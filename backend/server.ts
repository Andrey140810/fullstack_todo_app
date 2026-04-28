import express from "express";
import cors from "cors";

const port = 3007;
const app = express();

let todos: Array<{
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}> = [];

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.get("/api/todos", (req, res) => {
  res.status(200).json(todos);
});

app.post("/api/todos", (req, res) => {
  const { text } = req.body;

  if (!text || text.trim() === "") {
    return res.status(400).json({ error: "Text is required" });
  }

  const newTodo = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    text: text.trim(),
    completed: false,
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

app.patch("/api/todos/:id", (req, res) => {
  const { id } = req.params;
  const { text, completed } = req.body;

  const index = todos.findIndex((todo) => todo.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Todo not found" });
  }

  if (typeof text === "string") todos[index].text = text.trim();
  if (typeof completed === "boolean") todos[index].completed = completed;

  res.status(200).json(todos[index]);
});

app.delete("/api/todos/:id", (req, res) => {
  const { id } = req.params;

  const index = todos.findIndex((todo) => todo.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Todo not found" });
  }

  const deleteTodo = todos.splice(index, 1)[0];

  res.status(200).json(deleteTodo);
});

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
