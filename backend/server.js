
import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;
const FILE = "./samples.json";

function readSamples() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

function saveSamples(samples) {
  fs.writeFileSync(FILE, JSON.stringify(samples, null, 2));
}

app.get("/", (req, res) => {
  res.send("FoodSure Backend Running");
});

app.get("/api/samples", (req, res) => {
  res.json(readSamples());
});

app.post("/api/samples", (req, res) => {
  const samples = readSamples();

  const newSample = {
    id: Date.now().toString(),
    ...req.body
  };

  samples.push(newSample);
  saveSamples(samples);

  res.status(201).json(newSample);
});

app.put("/api/samples/:id", (req, res) => {
  const samples = readSamples();
  const index = samples.findIndex(
    sample => sample.id === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({ message: "Sample not found" });
  }

  samples[index] = {
    ...samples[index],
    ...req.body
  };

  saveSamples(samples);
  res.json(samples[index]);
});

app.delete("/api/samples/:id", (req, res) => {
  let samples = readSamples();

  samples = samples.filter(
    sample => sample.id !== req.params.id
  );

  saveSamples(samples);
  res.json({ message: "Sample deleted successfully" });
});


app.listen(PORT, "0.0.0.0", () => {
  console.log(`FoodSure Backend running on port ${PORT}`);
});