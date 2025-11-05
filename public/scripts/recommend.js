async function loadRecommendations(userId, productId) {
  const recDiv = document.getElementById("recommendations");
  recDiv.innerHTML = "<p>Loading recommendations...</p>";

  try {
    const response = await fetch(`/api/recommend-proxy?user_id=${userId}&product_id=${productId}`);
    const data = await response.json();

    if (!data.recommendations) {
      recDiv.innerHTML = "<p>No recommendations available</p>";
      return;
    }

    recDiv.innerHTML = `
      <h3>Recommended for You</h3>
      <ul>${data.recommendations.map(item => `<li>${item}</li>`).join('')}</ul>
    `;
  } catch (err) {
    recDiv.innerHTML = "<p>Error loading recommendations</p>";
    console.error("Recommendation Error:", err);
  }
}

// Example usage:
loadRecommendations("U001", 1);
