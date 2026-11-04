import os
os.environ["KERAS_BACKEND"] = "torch"
import keras
from keras.models import Sequential, load_model
from keras.layers import Input, LSTM, Dense, Dropout
from keras.callbacks import EarlyStopping, ModelCheckpoint

def build_lstm_model(input_shape=(60, 1), learning_rate=0.001):
    """
    Constructs the dedicated LSTM (Long Short-Term Memory) Network:
    - Input: (batch_size, 60, 1)
    - Layer 1: LSTM (50 units, return_sequences=True)
    - Layer 2: LSTM (50 units, return_sequences=False)
    - Layer 3: Dense (25 units, activation='relu')
    - Layer 4: Dense (1 unit, linear output)
    Compiled with Adam optimizer and Mean Squared Error (MSE) loss.
    """
    model = Sequential([
        Input(shape=input_shape),
        LSTM(50, return_sequences=True),
        LSTM(50, return_sequences=False),
        Dense(25, activation='relu'),
        Dense(1)
    ], name="Dedicated_LSTM_Stock_Predictor")
    
    optimizer = keras.optimizers.Adam(learning_rate=learning_rate)
    model.compile(optimizer=optimizer, loss='mean_squared_error', metrics=['mae'])
    return model

def train_lstm_model(model, X_train, y_train, X_val=None, y_val=None, epochs=35, batch_size=32, save_path=None):
    """
    Trains the LSTM model with EarlyStopping to avoid overfitting and restores best weights.
    Returns:
        tuple: (model, history_dict)
    """
    callbacks = [
        EarlyStopping(
            monitor='val_loss' if X_val is not None else 'loss',
            patience=6,
            restore_best_weights=True,
            verbose=1
        )
    ]
    
    if save_path:
        os.makedirs(os.path.dirname(save_path), exist_ok=True)
        callbacks.append(
            ModelCheckpoint(
                filepath=save_path,
                monitor='val_loss' if X_val is not None else 'loss',
                save_best_only=True,
                verbose=0
            )
        )
        
    validation_data = (X_val, y_val) if (X_val is not None and y_val is not None) else None
    
    history = model.fit(
        X_train, y_train,
        validation_data=validation_data,
        epochs=epochs,
        batch_size=batch_size,
        callbacks=callbacks,
        shuffle=False,
        verbose=1
    )
    
    if save_path and not os.path.exists(save_path):
        model.save(save_path)
        
    history_dict = {
        "loss": [float(x) for x in history.history.get("loss", [])],
        "val_loss": [float(x) for x in history.history.get("val_loss", [])] if X_val is not None else [],
        "mae": [float(x) for x in history.history.get("mae", [])],
        "val_mae": [float(x) for x in history.history.get("val_mae", [])] if X_val is not None else []
    }
        
    return model, history_dict

def save_lstm(model, filepath):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    model.save(filepath)

def load_lstm(filepath):
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"LSTM model checkpoint not found at: {filepath}")
    return load_model(filepath)
