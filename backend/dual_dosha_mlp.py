# -*- coding: utf-8 -*-
"""
AyuAllopia Prakrthi Analysis — Upgraded Dual-Dosha Regularized MLP Classifier
Reusable, leakage-free scikit-learn compatible estimator combining:
  1. Core 20 statistically validated Prakriti features (removing 9 noisy lifestyle features)
  2. Domain-engineered Ayurvedic Tridosha affinity, dominance-gap & dual-dosha co-activation scores
     (fitted strictly inside each training fold from pure single-dosha trait likelihoods)
  3. 5-seed Bagged Regularized MLP ensemble (variance reduction on scarce dual-dosha classes)
  4. Prior-adjusted decoding (tau = 0.5) to counter 13:1 majority-class imbalance
"""

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, ClassifierMixin, TransformerMixin
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import OneHotEncoder, StandardScaler

CORE_20_FEATURES = [
    "Body Size", "Body Weight", "Height", "Bone Structure", "Complexion",
    "General feel of skin", "Texture of Skin", "Hair Color", "Appearance of Hair",
    "Shape of face", "Eyes", "Eyelashes", "Blinking of Eyes", "Cheeks", "Nose",
    "Teeth and gums", "Lips", "Nails", "Appetite", "Liking tastes",
]


class TridoshaDomainTransformer(BaseEstimator, TransformerMixin):
    """
    Extracts 20-trait One-Hot features concatenated with 12 domain-informed
    Ayurvedic Tridosha features computed strictly from training-fold pure
    single-dosha (Vata, Pitta, Kapha) trait likelihoods (zero test leakage).
    """

    def __init__(self, core_features=None, vata_idx=3, pitta_idx=1, kapha_idx=0):
        self.core_features = core_features
        self.vata_idx = vata_idx
        self.pitta_idx = pitta_idx
        self.kapha_idx = kapha_idx

    def _select_core(self, X):
        cols = self.core_features if self.core_features is not None else CORE_20_FEATURES
        if isinstance(X, pd.DataFrame):
            present = [c for c in cols if c in X.columns]
            return X[present].astype(str).apply(lambda s: s.str.strip())
        arr = np.asarray(X, dtype=str)
        return pd.DataFrame(arr[:, :len(cols)], columns=cols)

    def _compute_domain_matrix(self, df_core: pd.DataFrame) -> np.ndarray:
        n = len(df_core)
        vs = np.zeros(n, dtype=float)
        ps = np.zeros(n, dtype=float)
        ks = np.zeros(n, dtype=float)

        for col, mapping in self.trait_weights_.items():
            vals = df_core[col].values
            default_w = (1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0)
            for i, val in enumerate(vals):
                wv, wp, wk = mapping.get(val, default_w)
                vs[i] += wv
                ps[i] += wp
                ks[i] += wk

        tot = vs + ps + ks + 1e-9
        vr, pr, kr = vs / tot, ps / tot, ks / tot
        return np.column_stack([
            vr, pr, kr,
            vr - pr, vr - kr, pr - kr,
            vr * pr, vr * kr, pr * kr,
            np.minimum(vr, pr), np.minimum(vr, kr), np.minimum(pr, kr),
        ])

    def fit(self, X, y):
        df_core = self._select_core(X)
        y_arr = np.asarray(y)
        pure_v = (y_arr == self.vata_idx)
        pure_p = (y_arr == self.pitta_idx)
        pure_k = (y_arr == self.kapha_idx)

        self.core_cols_ = list(df_core.columns)
        self.trait_weights_ = {}
        for col in self.core_cols_:
            col_vals = df_core[col].values
            mapping = {}
            for val in np.unique(col_vals):
                m = (col_vals == val)
                pv = (np.sum(m & pure_v) + 1.0) / (np.sum(pure_v) + 3.0)
                pp = (np.sum(m & pure_p) + 1.0) / (np.sum(pure_p) + 3.0)
                pk = (np.sum(m & pure_k) + 1.0) / (np.sum(pure_k) + 3.0)
                tot = pv + pp + pk
                mapping[val] = (float(pv / tot), float(pp / tot), float(pk / tot))
            self.trait_weights_[col] = mapping

        self.ohe_ = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
        self.ohe_.fit(df_core)

        dom_mat = self._compute_domain_matrix(df_core)
        self.scaler_ = StandardScaler()
        self.scaler_.fit(dom_mat)
        return self

    def transform(self, X):
        df_core = self._select_core(X)[self.core_cols_]
        ohe_mat = self.ohe_.transform(df_core)
        dom_mat = self.scaler_.transform(self._compute_domain_matrix(df_core))
        return np.hstack([ohe_mat, dom_mat])


class DualDoshaBaggedMLP(BaseEstimator, ClassifierMixin):
    """
    5-seed Bagged Regularized MLP with Domain Tridosha Features & Prior-Adjusted Decoding.
    - predict_proba(X): Returns calibrated ensemble softmax probabilities (sum = 1.0)
    - predict_proba_adjusted(X): Returns prior-adjusted normalized probabilities (tau = prior_tau)
    - predict(X): Argmax over prior-adjusted probabilities to prevent majority collapse
    """

    def __init__(
        self,
        hidden_layer_sizes=(64, 32),
        alpha=0.8,
        max_iter=500,
        seeds=(42, 7, 13, 21, 99),
        prior_tau=0.5,
        vata_idx=3,
        pitta_idx=1,
        kapha_idx=0,
    ):
        self.hidden_layer_sizes = hidden_layer_sizes
        self.alpha = alpha
        self.max_iter = max_iter
        self.seeds = seeds
        self.prior_tau = prior_tau
        self.vata_idx = vata_idx
        self.pitta_idx = pitta_idx
        self.kapha_idx = kapha_idx

    def fit(self, X, y):
        y_arr = np.asarray(y, dtype=int)
        self.classes_ = np.unique(y_arr)
        counts = np.bincount(y_arr, minlength=len(self.classes_)).astype(float)
        self.class_priors_ = counts / np.maximum(counts.sum(), 1.0)

        self.transformer_ = TridoshaDomainTransformer(
            vata_idx=self.vata_idx,
            pitta_idx=self.pitta_idx,
            kapha_idx=self.kapha_idx,
        )
        X_feat = self.transformer_.fit_transform(X, y_arr)

        self.estimators_ = []
        for seed in self.seeds:
            mlp = MLPClassifier(
                hidden_layer_sizes=self.hidden_layer_sizes,
                activation="relu",
                solver="adam",
                alpha=self.alpha,
                learning_rate_init=0.001,
                max_iter=self.max_iter,
                early_stopping=True,
                validation_fraction=0.15,
                n_iter_no_change=20,
                random_state=seed,
            )
            mlp.fit(X_feat, y_arr)
            self.estimators_.append(mlp)
        return self

    def predict_proba(self, X):
        X_feat = self.transformer_.transform(X)
        proba = np.zeros((X_feat.shape[0], len(self.classes_)), dtype=float)
        for est in self.estimators_:
            proba += est.predict_proba(X_feat)
        proba /= float(len(self.estimators_))
        return proba

    def predict_proba_adjusted(self, X):
        proba = self.predict_proba(X)
        if self.prior_tau > 0:
            adj = proba / np.power(np.maximum(self.class_priors_, 1e-6), self.prior_tau)
            adj /= np.sum(adj, axis=1, keepdims=True)
            return adj
        return proba

    def predict(self, X):
        adj = self.predict_proba_adjusted(X)
        return self.classes_[np.argmax(adj, axis=1)]
