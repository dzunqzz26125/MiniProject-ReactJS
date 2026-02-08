import { useState, useEffect } from "react";

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [priority, setPriority] = useState("");
  const [sortBy, setSortBy] = useState("");
  const limit = 9;

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setCurrentPage(1);
  }, [priority, sortBy]);

  useEffect(() => {
    fetchTodos();
  }, [currentPage, limit, search, priority, sortBy]);

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (search) params.append("q", search);
      if (priority) params.append("priority", priority);
      if (sortBy) {
        params.append("_sort", sortBy);
        params.append("_order", "asc");
      }
      params.append("_page", currentPage);
      params.append("_limit", limit);

      const url = `https://api-class-o1lo.onrender.com/api/v1/todos?${params}`;
      const response = await fetch(url);
      const data = await response.json();

      // console.log(data);

      if (data.meta) {
        const todosArray = Array.isArray(data.data)
          ? data.data
          : data.data
            ? [data.data]
            : [];
        setTodos(todosArray);
        setTotalPages(data.meta.totalPages || 1);
      } else {
        let filteredTodos = Array.isArray(data.data)
          ? data.data
          : data.data
            ? [data.data]
            : [];

        if (search) {
          filteredTodos = filteredTodos.filter((todo) =>
            (todo.title || todo.name || "")
              .toLowerCase()
              .includes(search.toLowerCase()),
          );
        }

        if (priority) {
          filteredTodos = filteredTodos.filter(
            (todo) =>
              String(todo.priority || "").toLowerCase() ===
              priority.toLowerCase(),
          );
        }

        if (sortBy === "priority") {
          const map = { high: 1, medium: 2, low: 3 };
          filteredTodos.sort((a, b) => {
            const aP = map[String(a.priority || "").toLowerCase()] || 999;
            const bP = map[String(b.priority || "").toLowerCase()] || 999;
            return aP - bP;
          });
        } else if (sortBy === "dueDate") {
          filteredTodos.sort((a, b) => {
            const aDate = a.dueDate ? new Date(a.dueDate) : new Date("9999");
            const bDate = b.dueDate ? new Date(b.dueDate) : new Date("9999");
            return aDate - bDate;
          });
        }

        const total = Math.ceil(filteredTodos.length / limit);
        setTotalPages(total || 1);
        const start = (currentPage - 1) * limit;
        setTodos(filteredTodos.slice(start, start + limit));
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (todo) => {
    if (todo.completed || todo.isCompleted)
      return { text: "Hoàn thành", color: "bg-green-100 text-green-800" };
    if (!todo.dueDate)
      return { text: "Đang thực hiện", color: "bg-blue-100 text-blue-800" };
    const dueDate = new Date(todo.dueDate);
    if (dueDate < new Date())
      return { text: "Quá hạn", color: "bg-red-100 text-red-800" };
    return { text: "Đang thực hiện", color: "bg-blue-100 text-blue-800" };
  };

  const getPriorityColor = (priority) => {
    const p = String(priority || "").toLowerCase();
    if (p === "high" || p === "1") return "bg-red-500";
    if (p === "medium" || p === "2") return "bg-yellow-500";
    if (p === "low" || p === "3") return "bg-green-500";
    return "bg-gray-500";
  };

  const getPriorityText = (priority) => {
    const p = String(priority || "").toLowerCase();
    if (p === "high" || p === "1") return "🔴 Cao";
    if (p === "medium" || p === "2") return "🟡 Trung bình";
    if (p === "low" || p === "3") return "🟢 Thấp";
    return "⚪ Không xác định";
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📝 Danh Sách Việc Cần Làm
          </h1>
          <p className="text-gray-600">
            Quản lý công việc hiệu quả và khoa học
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <input
                type="text"
                placeholder="🔍 Tìm kiếm công việc..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">Tất cả mức độ</option>
                <option value="high">Cao</option>
                <option value="medium">Trung bình</option>
                <option value="low">Thấp</option>
              </select>
            </div>

            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">Sắp xếp</option>
                <option value="priority">Độ ưu tiên</option>
                <option value="dueDate">Hạn chót</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {Array.isArray(todos) &&
                todos.map((todo, index) => {
                  if (!todo || typeof todo !== "object") return null;
                  const status = getStatus(todo);
                  return (
                    <div
                      key={todo._id || todo.id || index}
                      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                    >
                      <div
                        className={`h-2 ${getPriorityColor(todo.priority)}`}
                      ></div>

                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-800 mb-3 line-clamp-2">
                          {String(
                            todo.title || todo.name || "Không có tiêu đề",
                          )}
                        </h3>

                        {todo.description && (
                          <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                            {String(todo.description)}
                          </p>
                        )}

                        <div className="space-y-2 mb-4">
                          {todo.dueDate && (
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="mr-2">📅</span>
                              <span>
                                Hạn:{" "}
                                {new Date(todo.dueDate).toLocaleDateString(
                                  "vi-VN",
                                )}
                              </span>
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}
                            >
                              {status.text}
                            </span>

                            <span className="text-xs font-medium text-gray-600">
                              {getPriorityText(todo.priority)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  ← Trước
                </button>

                <div className="flex gap-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`px-4 py-2 rounded-lg ${
                        currentPage === i + 1
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Sau →
                </button>

                <span className="text-sm text-gray-600">
                  Trang {currentPage} / {totalPages}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TodoList;
