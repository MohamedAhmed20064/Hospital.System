"""
preprocess.py — Load Kaggle No-Show Appointments CSV and extract ML-ready features.
"""

import os
import pandas as pd
import numpy as np

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "noshowappointments-kagglev2-may-2016.csv")


def load_and_preprocess(path: str = DATA_PATH) -> tuple[pd.DataFrame, pd.Series]:
    """
    Returns
    -------
    X : DataFrame with columns
        Age, Gender, Scholarship, Hipertension, Diabetes,
        Alcoholism, SMS_received, day_of_week, hour_of_day
    y : Series  (1 = no-show, 0 = showed up)
    """
    df = pd.read_csv(path)

    # --- target ---
    df["NoShow"] = df["No-show"].map({"Yes": 1, "No": 0})

    # --- datetime features ---
    df["ScheduledDay"] = pd.to_datetime(df["ScheduledDay"])
    df["AppointmentDay"] = pd.to_datetime(df["AppointmentDay"])

    df["day_of_week"] = df["AppointmentDay"].dt.dayofweek          # 0=Mon … 6=Sun
    df["hour_of_day"] = df["ScheduledDay"].dt.hour                 # 0-23

    # --- gender encoding ---
    df["Gender"] = df["Gender"].map({"F": 0, "M": 1}).astype(int)

    # --- clip unrealistic ages ---
    df["Age"] = df["Age"].clip(lower=0, upper=115)

    # --- select features ---
    feature_cols = [
        "Age",
        "Gender",
        "Scholarship",
        "Hipertension",
        "Diabetes",
        "Alcoholism",
        "SMS_received",
        "day_of_week",
        "hour_of_day",
    ]

    X = df[feature_cols].copy()
    y = df["NoShow"].copy()

    # drop rows with NaN (shouldn't be any, but safety)
    mask = X.notna().all(axis=1) & y.notna()
    X = X[mask].reset_index(drop=True)
    y = y[mask].reset_index(drop=True)

    return X, y


if __name__ == "__main__":
    X, y = load_and_preprocess()
    print(f"Features shape : {X.shape}")
    print(f"Target balance : {y.value_counts().to_dict()}")
    print(X.head())
