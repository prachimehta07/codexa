
import { useState } from "react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Select from "../../components/ui/Select.jsx";

const emptyCase = {
  input: "",
  output: "",
  size: "small",
  isHidden: false
};

export default function AdminCreateProblem() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    difficulty: "easy",
    constraints: "",
    scheduledDate: "",
    testCases: [{ ...emptyCase }]
  });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const updateTestCase = (index, key, value) => {
    setForm((prev) => {
      const nextCases = prev.testCases.map((item, idx) =>
        idx === index ? { ...item, [key]: value } : item
      );
      return { ...prev, testCases: nextCases };
    });
  };

  const addTestCase = () => {
    setForm((prev) => ({
      ...prev,
      testCases: [...prev.testCases, { ...emptyCase }]
    }));
  };

  const removeTestCase = (index) => {
    setForm((prev) => ({
      ...prev,
      testCases: prev.testCases.filter((_, idx) => idx !== index)
    }));
  };

  const sanitizeValue = (value) => {
    if (!value) return value;
    return value.replace(/^\s*(input:|output:)\s*/i, "").trim();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        scheduledDate: form.scheduledDate || null,
        testCases: form.testCases.map((item) => ({
          ...item,
          input: sanitizeValue(item.input),
          output: sanitizeValue(item.output)
        }))
      };
      await api.post("/problems", payload);
      setStatus("Problem created successfully.");
      setForm({
        title: "",
        description: "",
        difficulty: "easy",
        constraints: "",
        scheduledDate: "",
        testCases: [{ ...emptyCase }]
      });
    } catch (error) {
      setStatus(error.response?.data?.message || "Failed to create problem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <h2 className="text-xl font-semibold">Create problem</h2>
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <Input
          label="Title"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          required
        />
        <label className="block space-y-2 text-sm">
          <span className="text-app-muted">Description</span>
          <textarea
            className="min-h-[140px] w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-app-text placeholder:text-app-muted focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            required
          />
        </label>
        <label className="block space-y-2 text-sm">
          <span className="text-app-muted">Constraints</span>
          <textarea
            className="min-h-[100px] w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-app-text placeholder:text-app-muted focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            value={form.constraints}
            onChange={(event) => setForm({ ...form, constraints: event.target.value })}
          />
        </label>
        <div className="grid gap-4 md:grid-cols-3">
          <Select
            label="Difficulty"
            value={form.difficulty}
            onChange={(event) => setForm({ ...form, difficulty: event.target.value })}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </Select>
          <Input
            label="Scheduled date (optional)"
            type="date"
            value={form.scheduledDate}
            onChange={(event) => setForm({ ...form, scheduledDate: event.target.value })}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Test cases</h3>
            <Button type="button" variant="ghost" onClick={addTestCase}>
              Add test case
            </Button>
          </div>
          {form.testCases.map((testCase, index) => (
            <div key={index} className="rounded-lg border border-app-border p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block space-y-2 text-sm">
                  <span className="text-app-muted">Input</span>
                  <textarea
                    className="min-h-[80px] w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-app-text placeholder:text-app-muted focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    value={testCase.input}
                    onChange={(event) => updateTestCase(index, "input", event.target.value)}
                    required
                  />
                </label>
                <label className="block space-y-2 text-sm">
                  <span className="text-app-muted">Output</span>
                  <textarea
                    className="min-h-[80px] w-full rounded-md border border-app-border bg-app-bg px-3 py-2 text-app-text placeholder:text-app-muted focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    value={testCase.output}
                    onChange={(event) => updateTestCase(index, "output", event.target.value)}
                    required
                  />
                </label>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <Select
                  label="Size"
                  value={testCase.size}
                  onChange={(event) => updateTestCase(index, "size", event.target.value)}
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </Select>
                <label className="flex items-center gap-2 text-sm text-app-muted">
                  <input
                    type="checkbox"
                    checked={testCase.isHidden}
                    onChange={(event) => updateTestCase(index, "isHidden", event.target.checked)}
                  />
                  Hidden test case
                </label>
                {form.testCases.length > 1 && (
                  <Button
                    type="button"
                    variant="danger"
                    className="w-fit"
                    onClick={() => removeTestCase(index)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create problem"}
          </Button>
          {status && <span className="text-sm text-app-muted">{status}</span>}
        </div>
      </form>
    </Card>
  );
}
