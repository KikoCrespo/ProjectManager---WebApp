import pkg from "../generated/prisma/index.js"; // client Prisma gerado
const { PrismaClient } = pkg;
const prisma = new PrismaClient();

/*
  Model Task (o teu):
    title, description, badge, state, endDate,
    managerId -> manager (User, relação "managerTask")
    projectId -> project
    helpers   -> User[] (relação "HelperUsers")
*/

// Ajusta aos valores de "state" que usas na app (o primeiro é o valor por defeito)
const STATES = ["Pending", "InProgress", "Completed"];

const taskInclude = {
    manager: { select: { id: true, name: true } },
    helpers: { select: { id: true, name: true } },
    project: { select: { id: true, name: true } },
    files: { orderBy: [{ uploadedAt: "desc" }] },
};

/* ---------- Auxiliares ---------- */
const isBlank = (v) => v === undefined || v === null || !String(v).trim();
const toIds = (arr) => [...new Set(arr.map(Number))];

function parseDate(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) throw new Error("INVALID_DATE");
    return d;
}

async function usersExist(ids) {
    if (!ids.length) return true;
    const found = await prisma.user.count({ where: { id: { in: ids } } });
    return found === ids.length;
}

/* ---------- CREATE: POST /tasks ---------- */
// Body: { title, description, badge, state?, endDate, projectId, managerId?, helpers: [ids] }
// managerId: se existir req.user (middleware de auth) usa o utilizador autenticado.
export const createTask = async (req, res) => {
    try {
        const { title, description, badge, state, endDate, projectId, helpers = [] } = req.body;
        const managerId = req.user?.id ?? req.body.managerId;

        if (isBlank(title)) return res.status(400).json({ message: "title is required" });
        if (isBlank(description)) return res.status(400).json({ message: "description is required" });
        if (isBlank(badge)) return res.status(400).json({ message: "badge is required" });
        if (!endDate) return res.status(400).json({ message: "endDate is required" });
        if (!projectId) return res.status(400).json({ message: "projectId is required" });
        if (!managerId) return res.status(400).json({ message: "managerId is required" });
        if (!Array.isArray(helpers)) return res.status(400).json({ message: "helpers must be an array" });

        const finalState = state ?? STATES[0];
        if (!STATES.includes(finalState)) {
            return res.status(400).json({ message: `state must be one of: ${STATES.join(", ")}` });
        }

        let deadline;
        try {
            deadline = parseDate(endDate);
        } catch {
            return res.status(400).json({ message: "endDate is invalid" });
        }

        const project = await prisma.project.findUnique({
            where: { id: Number(projectId) },
            select: { id: true },
        });
        
        if (!project) return res.status(404).json({ message: "Project not found" });

        const helperIds = toIds(helpers).filter((id) => id !== Number(managerId));
        if (!(await usersExist([...helperIds, Number(managerId)]))) {
            return res.status(400).json({ message: "Manager or one or more helpers do not exist" });
        }

        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                description: description.trim(),
                badge: badge.trim(),
                state: finalState,
                endDate: deadline,
                project: { connect: { id: project.id } },
                manager: { connect: { id: Number(managerId) } },
                helpers: { connect: helperIds.map((id) => ({ id })) },
            },
            include: taskInclude,
        });

        return res.status(201).json(task);
    } catch (error) {
        console.error("createTask error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/* ---------- READ (lista): GET /tasks?projectId=&state=&managerId= ---------- */
export const getTasks = async (req, res) => {
    try {
        const { projectId, state, managerId } = req.query;
        const userId = req.user?.id;

        const tasks = await prisma.task.findMany({
            where: {
                ...(projectId && { projectId: Number(projectId) }),
                ...(state && { state }),
                ...(managerId && { managerId: Number(managerId) }),
                ...(!projectId && !state && !managerId && userId && {
                    OR: [
                        { managerId: Number(userId) },
                        { helpers: { some: { id: Number(userId) } } },
                    ],
                }),
            },
            orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
            include: taskInclude,
        });

        return res.json(tasks);
    } catch (error) {
        console.error("getTasks error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/* ---------- READ (uma): GET /tasks/:id ---------- */
export const getTaskById = async (req, res) => {
    try {
        const task = await prisma.task.findUnique({
            where: { id: Number(req.params.id) },
            include: taskInclude,
        });
        if (!task) return res.status(404).json({ message: "Task not found" });

        return res.json(task);
    } catch (error) {
        console.error("getTaskById error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/* ---------- UPDATE: PATCH /tasks/:id ---------- */
// Só atualiza os campos enviados. Se enviares "helpers", substitui a lista toda.
export const updateTask = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { title, description, badge, state, endDate, managerId, helpers } = req.body;

        for (const [campo, valor] of Object.entries({ title, description, badge })) {
            if (valor !== undefined && isBlank(valor)) {
                return res.status(400).json({ message: `${campo} cannot be empty` });
            }
        }
        if (state !== undefined && !STATES.includes(state)) {
            return res.status(400).json({ message: `state must be one of: ${STATES.join(", ")}` });
        }
        if (helpers !== undefined && !Array.isArray(helpers)) {
            return res.status(400).json({ message: "helpers must be an array" });
        }

        let deadline;
        if (endDate !== undefined) {
            try {
                deadline = parseDate(endDate);
            } catch {
                return res.status(400).json({ message: "endDate is invalid" });
            }
        }

        const current = await prisma.task.findUnique({
            where: { id },
            select: { id: true, managerId: true },
        });
        if (!current) return res.status(404).json({ message: "Task not found" });

        const finalManagerId = managerId !== undefined ? Number(managerId) : current.managerId;

        let helperIds;
        if (helpers !== undefined) {
            helperIds = toIds(helpers).filter((h) => h !== finalManagerId);
        }

        const toCheck = [...(helperIds ?? []), ...(managerId !== undefined ? [finalManagerId] : [])];
        if (!(await usersExist(toCheck))) {
            return res.status(400).json({ message: "Manager or one or more helpers do not exist" });
        }

        const task = await prisma.task.update({
            where: { id },
            data: {
                ...(title !== undefined && { title: title.trim() }),
                ...(description !== undefined && { description: description.trim() }),
                ...(badge !== undefined && { badge: badge.trim() }),
                ...(state !== undefined && { state }),
                ...(deadline !== undefined && { endDate: deadline }),
                ...(managerId !== undefined && { manager: { connect: { id: finalManagerId } } }),
                ...(helperIds !== undefined && { helpers: { set: helperIds.map((h) => ({ id: h })) } }),
            },
            include: taskInclude,
        });

        return res.json(task);
    } catch (error) {
        console.error("updateTask error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/* ---------- DELETE: DELETE /tasks/:id ---------- */
export const deleteTask = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const exists = await prisma.task.findUnique({ where: { id }, select: { id: true } });
        if (!exists) return res.status(404).json({ message: "Task not found" });

        await prisma.task.delete({ where: { id } });
        return res.status(204).send();
    } catch (error) {
        console.error("deleteTask error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

/* ---------- CREATE: POST /tasks/:id/attachments ---------- */
export const uploadTaskAttachment = async (req, res) => {
    try {
        const taskId = Number(req.params.id);
        const category = String(req.body.category || "General").trim() || "General";

        const task = await prisma.task.findUnique({
            where: { id: taskId },
            select: { id: true, projectId: true },
        });

        if (!task) return res.status(404).json({ message: "Task not found" });
        if (!req.file) return res.status(400).json({ message: "File is required" });

        const file = await prisma.file.create({
            data: {
                filename: req.file.originalname,
                filepath: `/uploads/${req.file.filename}`,
                category,
                projectId: task.projectId,
                taskId: task.id,
            },
        });

        return res.status(201).json(file);
    } catch (error) {
        console.error("uploadTaskAttachment error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
