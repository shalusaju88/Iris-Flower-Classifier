# 🌸 Iris Flower Classifier Web Application

A professional, high-performance web application that classifies Iris flowers into three distinct species (*Setosa*, *Versicolor*, *Virginica*) in real-time. Built with a clean separation between the **Front-End UI (HTML5, Vanilla CSS, JS)** and the **Back-End API (Python Flask & scikit-learn)**.

---

## 🎨 Application Preview

The interface features a premium modern dark-themed glassmorphism layout, featuring:
- **🎛️ Feature Inputs:** Interactive sliders representing sepal/petal dimensions (cm).
- **🔮 Live AI Prediction:** Dynamic AJAX request classification updates on-the-fly without refreshing the page.
- **📊 Model Confidence:** Animated progress indicators tracking classification probability.
- **🌲 Feature Influence:** Visual analysis showing which physical attributes influence model predictions the most.
- **📁 Reference Dataset:** Dynamic table with local browser search & filtering functionality.

---

## 🏗️ System Architecture

The project maintains a clean architectural split, making it easy to understand and present for internship reviews:

```
├── app.py                  # Python Flask Back-End Server (Model load, train, API endpoints)
├── requirements.txt        # Backend dependencies
├── .gitignore              # Prevents staging system/runtime cache files
├── templates/
│   └── index.html          # Front-End HTML Layout Structure
└── static/
    ├── css/
    │   └── style.css       # Premium Dark-Theme CSS Variable Layout
    ├── js/
    │   └── main.js         # JavaScript AJAX Controller (Event listeners & fetch bridge)
    └── images/
        ├── setosa.png      # AI-generated Vector Setosa illustration
        ├── versicolor.png  # AI-generated Vector Versicolor illustration
        └── virginica.png   # AI-generated Vector Virginica illustration
```

### 🔁 Front-End & Back-End Communication Flow:
1. **Input Stage:** Moving any slider updates the respective dimension value.
2. **Asynchronous Request:** JavaScript gathers the values and fires a background `POST` request containing JSON data to the `/api/predict` server endpoint.
3. **Model Prediction:** The Back-End Flask server feeds the inputs to the trained **Random Forest Classifier** model.
4. **Response:** The server returns predictions and probability metrics back as a JSON response.
5. **Interactive Render:** JavaScript receives the JSON, dynamically updates UI progress bars, adjusts CSS neon glows, and slides in the corresponding flower illustration asset.

---

## 🚀 Installation & Local Execution

Follow these simple steps to run the application on your computer:

### 1. Clone the repository
```bash
git clone https://github.com/shalusaju88/Iris-Flower-Classifier.git
cd Iris-Flower-Classifier
```

### 2. Install dependencies
Ensure Python is installed, then run:
```bash
pip install -r requirements.txt
```

### 3. Run the Back-End server
Start the Flask application:
```bash
python app.py
```

### 4. Access the Web Dashboard
Open your web browser and navigate to:
🌐 **[http://127.0.0.1:5000](http://127.0.0.1:5000)**

---

## 📊 Machine Learning Model Details

- **Classifier:** Random Forest Classifier (100 estimators)
- **Dataset:** Fisher's classic Iris dataset (150 samples)
- **Stratified Test Split:** 20%
- **Evaluation Accuracy:** **90.0%**
- **Primary Influential Features:** Petal Width and Petal Length

---

## 📝 Key Concepts Demonstrated

- **Asynchronous AJAX Fetch API** (zero page-reloads)
- **Python Flask REST API development** (`GET`/`POST` JSON exchanges)
- **scikit-learn predictive modeling** (classification & feature importance computation)
- **Modern responsive UI design** (CSS Custom Properties, flexbox, grid, glassmorphism, keyframe animations)