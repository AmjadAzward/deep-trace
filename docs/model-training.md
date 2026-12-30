# Research head training

Training requires explicit consent in Research lab → training and both classes in each of train, validation and test. Choose the appropriate frozen detector, source groups, epochs and learning rate. The CPU classifier consumes 33 features, one detector score and a 32-bin normalized input histogram. It fits a 16-unit ReLU hidden layer and sigmoid output using Adam with batches up to eight.

After each epoch the experiment records training loss and accuracy, validation accuracy and Brier loss. It retains the lowest validation loss and stops after eight stale epochs. The restored head is tested only after fitting. Export JSON to retain weights, biases and configuration. This experimental path does not modify the installed detector, register a new inference graph or offer large-scale fine-tuning. The generic optional Torch dependencies are separate.
