import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import SprintsBoard from "./SprintsBoard.tsx";
import Modal from "./Modal.tsx";
import SprintBoard from "./SprintBoard.tsx";
import { Link } from "react-router-dom";

function SmDashboard() {
  const [sprints, setSprints] = useState([]);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [openSprint, setOpenSprint] = useState<any>(null);
  const [openSprintTasks, setOpenSprintTasks] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [newSprintOpen, setNewSprintOpen] = useState(false);
  const [sprintForm, setSprintForm] = useState({
    name: "",
    goal: "",
    endDate: "",
  });
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [memberForm, setMemberForm] = useState({ userId: "" });
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [team, setTeam] = useState([]);
  const [taskForm, setTaskForm] = useState({
    name: "",
    description: "",
    priority: "MEDIUM",
    userId: "",
  });

  const fetchSprints = () =>
    fetch(`http://localhost:8080/api/sprints/${user.id}`)
      .then((r) => r.json())
      .then((d) => setSprints(d.sprints || []));

  useEffect(() => {
    fetchSprints();
  }, []);

  function openBoardFor(sprint: any) {
    setOpenSprint(sprint);
    setLoadingTasks(true);
    fetch(`http://localhost:8080/api/sprintTasks/${sprint.id}`)
      .then((r) => r.json())
      .then((d) =>
        setOpenSprintTasks(
          (d.tasks || []).map((t: any) => ({
            ...t,
            assigneeName: t.assignedTo,
          })),
        ),
      )
      .catch((err) => {
        console.error("Failed to fetch sprint tasks:", err);
        setOpenSprintTasks([]);
      })
      .finally(() => setLoadingTasks(false));
  }

  const fetchUsers = () =>
    fetch(`http://localhost:8080/api/users`)
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []));

  function openAddMember() {
    fetchUsers();
    setAddMemberOpen(true);
  }

  function addToTeam() {
    fetch("http://localhost:8080/api/addToTeam", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: memberForm.userId,
        scrumMasterId: user.id,
      }),
    })
      .then(() => {
        setAddMemberOpen(false);
        setMemberForm({ userId: "" });
      })
      .catch((err) => console.error("Add to team failed:", err));
  }

  function createSprint() {
    fetch("http://localhost:8080/api/createSprint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...sprintForm,
        scrumMaster_Id: user.id,
        endDate: `${sprintForm.endDate}T00:00:00`,
      }),
    })
      .then(() => {
        fetchSprints();
        setNewSprintOpen(false);
        setSprintForm({ name: "", goal: "", endDate: "" });
      })
      .catch((err) => console.error("Create sprint failed:", err));
  }

  const fetchTeam = () =>
    fetch(`http://localhost:8080/api/team/${user.id}`)
      .then((r) => r.json())
      .then((d) => setTeam(d.team || []));

  function openAddTask() {
    fetchTeam();
    setAddTaskOpen(true);
  }

  function addTask() {
    if (taskForm.userId === "") {
      alert("Please select a user");
      return;
    }
    fetch("http://localhost:8080/api/addTask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...taskForm,
        sprintId: openSprint.id,
        scrumMasterId: user.id,
      }),
    })
      .then(() => {
        openBoardFor(openSprint); // refetches this sprint's tasks
        setAddTaskOpen(false);
        setTaskForm({
          name: "",
          description: "",
          priority: "MEDIUM",
          userId: "",
        });
      })
      .catch((err) => console.error("Add task failed:", err));
  }

  function deleteSprint(id: string) {
    fetch(`http://localhost:8080/api/deleteSprint/${id}`, {
      method: "DELETE",
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(
            data.error || `Delete failed with status ${res.status}`,
          );
        }
        setOpenSprint(null);
        setOpenSprintTasks([]);
        fetchSprints();
      })
      .catch((err) => console.error("Delete sprint failed:", err));
  }

  return (
    <div className="relative flex flex-col min-h-screen w-screen p-6 overflow-hidden bg-(--color-bg-main) text-(--color-text-main)">
      <div className="absolute inset-0 pointer-events-none opacity-60 grid-texture" />
      <div className="absolute pointer-events-none rounded-full cyan-orb" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between w-full max-w-5xl mx-auto mb-6">
        <Link
          to="/"
          className="flex items-center gap-3 hover:opacity-80 transition"
        >
          <div className="w-8 h-8 rounded-lg bg-(--color-primary-light) border border-(--color-border-accent) flex items-center justify-center">
            <span className="text-sm text-(--color-primary)">⬡</span>
          </div>
          <div>
            <p className="text-sm font-semibold m-0 tracking-tight">
              SM Dashboard
            </p>
            <p className="font-mono text-[11px] text-(--color-text-muted) m-0">
              {user.name}
            </p>
          </div>
        </Link>
        <ThemeToggle />
      </div>

      {/* Toolbar */}
      <div className="relative z-10 flex gap-2 w-full max-w-5xl mx-auto mb-4">
        <button
          onClick={openAddMember}
          className="font-mono px-4 py-2 text-[12px] font-semibold bg-(--color-bg-card) text-(--color-text-muted) border border-(--color-border) rounded-lg transition active:scale-[0.985] hover:opacity-90"
        >
          + add member
        </button>
        <button
          onClick={() => setNewSprintOpen(true)}
          className="font-mono px-4 py-2 text-[12px] font-semibold bg-(--color-primary) text-(--color-button-text) rounded-lg transition active:scale-[0.985] hover:opacity-90"
        >
          + new sprint
        </button>
      </div>

      {/* Main view — sprints board */}
      <div className="relative z-10 max-w-5xl mx-auto w-full">
        {sprints.length === 0 ? (
          <div className="bg-(--color-bg-card) border border-(--color-border) rounded-2xl p-8 text-center font-mono text-[13px] text-(--color-text-muted)">
            no sprints yet
          </div>
        ) : (
          <SprintsBoard
            key={sprints.length}
            initialSprints={sprints}
            onOpenBoard={(sprint) => openBoardFor(sprint)}
            onStatusChange={(sprintId, newStatus) => {
              fetch(`http://localhost:8080/api/sprints/${sprintId}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
              }).catch((err) =>
                console.error("Sprint status update failed:", err),
              );
            }}
          />
        )}
      </div>
      <Modal
        open={!!openSprint}
        onClose={() => {
          setOpenSprint(null);
          setOpenSprintTasks([]);
        }}
        title={openSprint ? `${openSprint.name} — board` : ""}
        maxWidth="max-w-5xl"
      >
        {openSprint &&
          (loadingTasks ? (
            <p className="font-mono text-[12px] text-(--color-text-muted) text-center py-8">
              loading tasks…
            </p>
          ) : (
            <>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => deleteSprint(openSprint.id)}
                  className="font-mono px-4 py-2 text-[12px] font-semibold bg-(--color-error-bg) text-(--color-error) border border-(--color-error-border) rounded-lg transition hover:opacity-90 active:scale-[0.98]"
                >
                  delete sprint
                </button>
                <button
                  onClick={openAddTask}
                  className="font-mono px-4 py-2 text-[12px] font-semibold bg-(--color-bg-muted) text-(--color-text-main) border border-(--color-border) rounded-lg transition hover:border-(--color-border-accent) active:scale-[0.98]"
                >
                  + task
                </button>
              </div>
              <SprintBoard
                sprintId={openSprint.id}
                initialTasks={openSprintTasks}
                onStatusChange={(taskId, newStatus) => {
                  fetch(`http://localhost:8080/api/updateStatus/${taskId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: newStatus }),
                  }).catch((err) =>
                    console.error("Task status update failed:", err),
                  );
                }}
              />
            </>
          ))}
      </Modal>
      <Modal
        open={newSprintOpen}
        onClose={() => setNewSprintOpen(false)}
        title="New Sprint"
      >
        <div className="flex flex-col gap-4">
          {[
            { placeholder: "sprint name", key: "name", icon: "◎" },
            { placeholder: "sprint goal", key: "goal", icon: "◈" },
          ].map(({ placeholder, key, icon }) => (
            <div key={key} className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-(--color-primary) pointer-events-none">
                {icon}
              </span>
              <input
                type="text"
                placeholder={placeholder}
                value={(sprintForm as any)[key]}
                onChange={(e) =>
                  setSprintForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className="font-mono w-full pl-9 pr-3 py-2.5 text-[13px] bg-(--color-bg-muted) border border-(--color-border) rounded-lg text-(--color-text-main) placeholder-(--color-text-muted) focus:outline-none focus:ring-2 focus:ring-(--color-focus) focus:border-(--color-border-accent) transition"
              />
            </div>
          ))}

          <div className="flex flex-col gap-1">
            <p className="font-mono text-[10px] text-(--color-text-muted) uppercase tracking-widest m-0">
              end date
            </p>
            <input
              type="date"
              value={sprintForm.endDate}
              onChange={(e) =>
                setSprintForm((f) => ({ ...f, endDate: e.target.value }))
              }
              className="font-mono w-full px-3 py-2.5 text-[13px] bg-(--color-bg-muted) border border-(--color-border) rounded-lg text-(--color-text-main) focus:outline-none focus:ring-2 focus:ring-(--color-focus) focus:border-(--color-border-accent) transition"
            />
          </div>

          <button
            onClick={createSprint}
            className="font-mono w-full py-2.5 bg-(--color-primary) text-(--color-button-text) rounded-lg text-[13px] font-semibold tracking-wider transition active:scale-[0.985] hover:opacity-90"
          >
            create sprint →
          </button>
        </div>
      </Modal>
      <Modal
        open={addMemberOpen}
        onClose={() => setAddMemberOpen(false)}
        title="Add Team Member"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-mono text-[10px] text-(--color-text-muted) uppercase tracking-widest m-0">
              select user
            </p>
            <select
              value={memberForm.userId}
              onChange={(e) => setMemberForm({ userId: e.target.value })}
              className="font-mono w-full px-3 py-2.5 text-[13px] bg-(--color-bg-muted) border border-(--color-border) rounded-lg text-(--color-text-main) focus:outline-none focus:ring-2 focus:ring-(--color-focus) transition"
            >
              <option value="">select user</option>
              {users.map((u: any) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={addToTeam}
            className="font-mono w-full py-2.5 bg-(--color-primary) text-(--color-button-text) rounded-lg text-[13px] font-semibold tracking-wider transition active:scale-[0.985] hover:opacity-90"
          >
            add member →
          </button>
        </div>
      </Modal>
      <Modal
        open={addTaskOpen}
        onClose={() => setAddTaskOpen(false)}
        title={`Add Task — ${openSprint?.name ?? ""}`}
      >
        <div className="flex flex-col gap-4">
          {[
            { placeholder: "task name", key: "name", icon: "◎" },
            { placeholder: "description", key: "description", icon: "◈" },
          ].map(({ placeholder, key, icon }) => (
            <div key={key} className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-(--color-primary) pointer-events-none">
                {icon}
              </span>
              <input
                type="text"
                placeholder={placeholder}
                value={(taskForm as any)[key]}
                onChange={(e) =>
                  setTaskForm((f) => ({ ...f, [key]: e.target.value }))
                }
                className="font-mono w-full pl-9 pr-3 py-2.5 text-[13px] bg-(--color-bg-muted) border border-(--color-border) rounded-lg text-(--color-text-main) placeholder-(--color-text-muted) focus:outline-none focus:ring-2 focus:ring-(--color-focus) focus:border-(--color-border-accent) transition"
              />
            </div>
          ))}

          <div className="flex flex-col gap-1">
            <p className="font-mono text-[10px] text-(--color-text-muted) uppercase tracking-widest m-0">
              assign to
            </p>
            <select
              value={taskForm.userId}
              onChange={(e) =>
                setTaskForm((f) => ({ ...f, userId: e.target.value }))
              }
              className="font-mono w-full px-3 py-2.5 text-[13px] bg-(--color-bg-muted) border border-(--color-border) rounded-lg text-(--color-text-main) focus:outline-none focus:ring-2 focus:ring-(--color-focus) transition"
            >
              <option value="">unassigned</option>
              {team.map((u: any) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <p className="font-mono text-[10px] text-(--color-text-muted) uppercase tracking-widest m-0">
              priority
            </p>
            <div className="flex rounded-lg overflow-hidden border border-(--color-border) font-mono text-[12px]">
              {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((p) => (
                <button
                  key={p}
                  onClick={() => setTaskForm((f) => ({ ...f, priority: p }))}
                  className={`flex-1 py-2 transition ${
                    taskForm.priority === p
                      ? "bg-(--color-primary) text-(--color-button-text) font-semibold"
                      : "bg-(--color-bg-muted) text-(--color-text-muted)"
                  }`}
                >
                  {p.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={addTask}
            className="font-mono w-full py-2.5 bg-(--color-primary) text-(--color-button-text) rounded-lg text-[13px] font-semibold tracking-wider transition active:scale-[0.985] hover:opacity-90"
          >
            add task →
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default SmDashboard;
