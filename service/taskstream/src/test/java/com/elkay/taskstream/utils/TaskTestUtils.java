package com.elkay.taskstream.utils;

import com.elkay.taskstream.task.model.TaskPriority;
import com.elkay.taskstream.task.model.TaskState;
import com.elkay.taskstream.task.model.TaskType;
import com.elkay.taskstream.task.payload.TaskRequest;

import java.time.LocalDateTime;
import java.time.ZoneId;

public final class TaskTestUtils {

    private TaskTestUtils() {
    }

    /** Creates a valid task request for controller tests. */
    public static TaskRequest createTaskRequest(Long projectId, Long assignedTo, String title, String description,
                                                TaskState state, TaskPriority priority, TaskType type) {
        TaskRequest request = new TaskRequest();
        request.setTitle(title);
        request.setDescription(description);
        request.setDueDate(LocalDateTime.now().plusDays(3)
                .withHour(0).withMinute(0).withSecond(0).withNano(0)
                .atZone(ZoneId.systemDefault()).toInstant());
        request.setState(state);
        request.setPriority(priority);
        request.setType(type);
        request.setProjectId(projectId);
        request.setAssignedTo(assignedTo);
        request.setTargetVersion("v1.0");
        return request;
    }

    public static TaskRequest createInvalidTaskRequest(Long projectId, String invalidField) {
        TaskRequest request = createTaskRequest(projectId, 1L, "Task title", "Task description",
                TaskState.NEW, TaskPriority.HIGH, TaskType.FEATURE);
        switch (invalidField) {
            case "title" -> request.setTitle(" ");
            case "description" -> request.setDescription(" ");
            case "dueDate" -> request.setDueDate(null);
            case "state" -> request.setState(null);
            case "priority" -> request.setPriority(null);
            case "type" -> request.setType(null);
            case "projectId" -> request.setProjectId(null);
            case "assignedTo" -> request.setAssignedTo(null);
            default -> throw new IllegalArgumentException("Unsupported invalid task field: " + invalidField);
        }
        return request;
    }
}
