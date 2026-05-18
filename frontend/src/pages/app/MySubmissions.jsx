import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Loading from "../../components/ui/Loading.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { formatDate } from "../../utils/format.js";

const verdictTone = (status) => {
  if (status === "Accepted") return "success";
  if (status === "Wrong Answer") return "danger";
  if (status === "TLE") return "warn";
  return "neutral";
};

export default function MySubmissions() {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [problemTitles, setProblemTitles] = useState({});
  const [loadingTitles, setLoadingTitles] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/submissions/my-submissions", {
          params: { page }
        });
        const submissions = data.data || [];
        setData(submissions);
        setTotalPages(data.pagination?.totalPages || 1);
        const ids = Array.from(
          new Set(submissions.map((item) => item.problem).filter(Boolean))
        );
        if (ids.length) {
          setLoadingTitles(true);
          const responses = await Promise.all(
            ids.map((id) => api.get(`/problems/${id}`).catch(() => null))
          );
          const map = {};
          responses.forEach((res) => {
            if (res?.data?._id) {
              map[res.data._id] = res.data.title;
            }
          });
          setProblemTitles(map);
          setLoadingTitles(false);
        }
      } catch (error) {
        console.error("Failed to load submissions", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [page]);

  if (loading) return <Loading label="Loading submissions" />;

  if (!data.length) {
    return <EmptyState title="No submissions yet" description="Solve today's problem to get started." />;
  }

  return (
    <Card>
      <h2 className="text-xl font-semibold text-app-text">My submissions</h2>
      <div className="mt-6 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-app-muted">
            <tr>
              <th className="pb-2">Problem</th>
              <th className="pb-2">Verdict</th>
              <th className="pb-2">Score</th>
              <th className="pb-2">Submitted</th>
              <th className="pb-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {data.map((submission) => (
              <tr key={submission._id}>
                <td className="py-3">
                  {problemTitles[submission.problem]
                    ? problemTitles[submission.problem]
                    : loadingTitles
                    ? "Loading..."
                    : "Unknown problem"}
                </td>
                <td className="py-3">
                  <Badge label={submission.status} tone={verdictTone(submission.status)} />
                </td>
                <td className="py-3">{submission.score ?? "-"}</td>
                <td className="py-3 text-app-muted">
                  {formatDate(submission.createdAt)}
                </td>
                <td className="py-3">
                  <Link
                    to={`/app/submissions/${submission._id}`}
                    className="text-app-accent"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </Card>
  );
}
