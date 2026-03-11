const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Parse JSON for request body
app.use("/images", express.static(path.join(__dirname, "images"))); // Serve static images

// URL for the json-server acting as our database
const JSON_SERVER_URL = "http://localhost:3000/quotes";

// Fetch all quotes
app.get("/api/quotes", async (req, res) => {
  try {
    const response = await fetch(JSON_SERVER_URL);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Error fetching quotes:", error);
    res.status(500).json({ error: "Failed to fetch quotes" });
  }
});

// Add a new quote
app.post("/api/quotes", async (req, res) => {
  try {
    const response = await fetch(JSON_SERVER_URL);
    const quotes = await response.json();

    // Generate a numeric ID (the next available number)
    const newId = quotes.length > 0 ? Math.max(...quotes.map(q => Number(q.id))) + 1 : 1;
    
    // Convert ID to string to match db.json format
    const newQuote = { id: newId.toString(), ...req.body }; 

    // Send the new quote to json-server
    const postResponse = await fetch(JSON_SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newQuote),
    });

    const data = await postResponse.json();
    res.status(postResponse.status).json(data);
  } catch (error) {
    console.error("Error adding quote:", error);
    res.status(500).json({ error: "Failed to add quote" });
  }
});

// Update an existing quote
app.put("/api/quotes/:id", async (req, res) => {
  try {
    const quoteId = req.params.id;
    
    // Build the updated object, ensuring `id` is the first key
    const updatedQuote = { id: quoteId, ...req.body };

    const response = await fetch(`${JSON_SERVER_URL}/${quoteId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedQuote),
    });

    const data = await response.json();

    // Create a new object to maintain key order if needed
    const reorderedData = { id: data.id, author: data.author, quote: data.quote };
    res.status(response.status).json(reorderedData);
  } catch (error) {
    console.error("Error updating quote:", error);
    res.status(500).json({ error: "Failed to update quote" });
  }
});

// Delete a quote
app.delete("/api/quotes/:id", async (req, res) => {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/${req.params.id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      res.status(200).json({ message: "Quote deleted successfully" });
    } else {
      res.status(response.status).json({ error: "Failed to delete quote" });
    }
  } catch (error) {
    console.error("Error deleting quote:", error);
    res.status(500).json({ error: "Failed to delete quote" });
  }
});

// Start the Express server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Serving static images from ${path.join(__dirname, "images")}`);
});

// Verify automatic server restart
console.log("Server restarted!");
