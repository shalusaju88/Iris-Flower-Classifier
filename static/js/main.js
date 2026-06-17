document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const form = document.getElementById('prediction-form');
  const sliders = form.querySelectorAll('input[type="range"]');
  const predictedSpeciesText = document.getElementById('predicted-species-name');
  const predictionImage = document.getElementById('prediction-image');
  const predictionBox = document.querySelector('.prediction-panel');
  const glowContainer = document.getElementById('glow-container');
  const datasetSearchInput = document.getElementById('dataset-search');
  const datasetTableBody = document.querySelector('#data-preview-table tbody');
  const importanceContainer = document.getElementById('importance-list');
  const accuracyBadge = document.getElementById('model-accuracy-badge');

  // Species assets structure
  const speciesConfigs = {
    setosa: {
      image: '/static/images/setosa.png',
      class: 'state-setosa',
      glow: 'var(--color-setosa)',
      emoji: '🌺'
    },
    versicolor: {
      image: '/static/images/versicolor.png',
      class: 'state-versicolor',
      glow: 'var(--color-versicolor)',
      emoji: '🌿'
    },
    virginica: {
      image: '/static/images/virginica.png',
      class: 'state-virginica',
      glow: 'var(--color-virginica)',
      emoji: '💜'
    }
  };

  let rawDataset = [];

  // Initialize event listeners for sliders
  sliders.forEach(slider => {
    slider.addEventListener('input', (e) => {
      // 1. Update text badge beside range input
      const valueSpan = document.getElementById(`val-${e.target.id}`);
      if (valueSpan) valueSpan.innerText = parseFloat(e.target.value).toFixed(1);
      
      // 2. Trigger asynchronous prediction API request
      performPrediction();
    });
  });

  // ─── API: Model Prediction ──────────────────────────────────────────────────
  function performPrediction() {
    // Collect slider measurements
    const payload = {
      sepal_length: parseFloat(document.getElementById('sepal_length').value),
      sepal_width: parseFloat(document.getElementById('sepal_width').value),
      petal_length: parseFloat(document.getElementById('petal_length').value),
      petal_width: parseFloat(document.getElementById('petal_width').value)
    };

    // Send prediction request to Flask API
    fetch('/api/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        console.error("API error:", data.error);
        return;
      }
      
      // Update UI components with prediction results
      updatePredictionUI(data);
    })
    .catch(err => console.error("Network error fetching prediction:", err));
  }

  function updatePredictionUI(data) {
    const species = data.prediction.toLowerCase();
    const config = speciesConfigs[species];

    if (!config) return;

    // 1. Update text & image
    predictedSpeciesText.innerText = data.prediction.toUpperCase();
    predictionImage.src = config.image;

    // 2. Adjust card active glows
    Object.values(speciesConfigs).forEach(item => {
      predictionBox.classList.remove(item.class);
    });
    predictionBox.classList.add(config.class);
    glowContainer.style.background = config.glow;

    // 3. Update probability bars
    for (const [name, prob] of Object.entries(data.probabilities)) {
      const percentage = (prob * 100).toFixed(1);
      
      // Update text
      const probText = document.getElementById(`${name}-prob-text`);
      if (probText) probText.innerText = `${percentage}%`;

      // Update progress bar fill width
      const barFill = document.getElementById(`${name}-bar-fill`);
      if (barFill) barFill.style.width = `${percentage}%`;
    }
  }

  // ─── API: Fetch Metrics & Feature Importance ──────────────────────────────
  function fetchMetrics() {
    fetch('/api/metrics')
      .then(res => res.json())
      .then(data => {
        // Update model accuracy tag
        accuracyBadge.innerText = `${(data.accuracy * 100).toFixed(1)}%`;

        // Render Feature Importance Bars
        renderFeatureImportance(data.feature_importances);
      })
      .catch(err => console.error("Error fetching model metrics:", err));
  }

  function renderFeatureImportance(importances) {
    importanceContainer.innerHTML = '';
    
    // Sort features by importance descending
    const sorted = Object.entries(importances).sort((a, b) => b[1] - a[1]);

    sorted.forEach(([name, score]) => {
      // Clean feature labels
      const cleanName = name.replace(' (cm)', '').replace(/^\w/, c => c.toUpperCase());
      const percentage = (score * 100).toFixed(1);

      const item = document.createElement('div');
      item.className = 'importance-item';
      item.innerHTML = `
        <span class="importance-name">${cleanName}</span>
        <div class="importance-bar-track">
          <div class="importance-bar-fill" style="width: ${percentage}%"></div>
        </div>
        <span class="importance-val">${score.toFixed(3)}</span>
      `;
      importanceContainer.appendChild(item);
    });
  }

  // ─── API: Fetch Dataset Preview ──────────────────────────────────────────────
  function fetchDataset() {
    fetch('/api/dataset')
      .then(res => res.json())
      .then(data => {
        rawDataset = data;
        populateTable(rawDataset);
      })
      .catch(err => console.error("Error fetching dataset preview:", err));
  }

  function populateTable(rows) {
    datasetTableBody.innerHTML = '';
    
    if (rows.length === 0) {
      datasetTableBody.innerHTML = `
        <tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No records found.</td></tr>
      `;
      return;
    }

    rows.forEach(row => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row['sepal length (cm)'].toFixed(1)}</td>
        <td>${row['sepal width (cm)'].toFixed(1)}</td>
        <td>${row['petal length (cm)'].toFixed(1)}</td>
        <td>${row['petal width (cm)'].toFixed(1)}</td>
        <td><span class="tag-species tag-${row.species.toLowerCase()}">${row.species}</span></td>
      `;
      datasetTableBody.appendChild(tr);
    });
  }

  // ─── Search Functionality ──────────────────────────────────────────────────
  datasetSearchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
      populateTable(rawDataset);
      return;
    }

    const filtered = rawDataset.filter(row => 
      row.species.toLowerCase().includes(query)
    );
    populateTable(filtered);
  });

  // ─── Initialize ─────────────────────────────────────────────────────────────
  performPrediction(); // Initial live prediction
  fetchMetrics();       // Populate static training info
  fetchDataset();       // Fill data preview table
});
