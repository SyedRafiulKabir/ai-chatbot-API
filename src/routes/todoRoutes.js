const express = require("express");
const {
    createToDo,
    getToDos,
    updateToDo,
    deleteToDo,
} = require("../controllers/todoController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/", getToDos);
router.get("/:userId", getToDos);
router.post("/", createToDo);
router.put("/:id", updateToDo);
router.delete("/:id", deleteToDo);

module.exports = router;
