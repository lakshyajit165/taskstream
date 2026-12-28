package com.elkay.taskstream.project.controller;

import com.elkay.taskstream.exception.BadRequestException;
import com.elkay.taskstream.payload.GenericResponse;
import com.elkay.taskstream.project.model.Project;
import com.elkay.taskstream.project.payload.PaginatedProjectAssigneeResponse;
import com.elkay.taskstream.project.payload.PaginatedProjectResponse;
import com.elkay.taskstream.project.payload.ProjectRequest;
import com.elkay.taskstream.project.payload.ProjectAssignee;
import com.elkay.taskstream.project.payload.ProjectResponse;
import com.elkay.taskstream.project.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    /**
     * In Spring Security:
     * Authorities are stored as strings like "ROLE_ADMIN", "ROLE_USER".
     * hasRole("X") automatically prepends "ROLE_".
     * hasAuthority("ROLE_X") checks the full string.
     * So if your UserDetails has authorities like "ROLE_ADMIN", then:
     * @PreAuthorize("hasRole('ADMIN')")
     * works (because hasRole adds ROLE_ internally).
     */

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create")
    public ResponseEntity<GenericResponse<ProjectResponse>> createProject(@Valid @RequestBody ProjectRequest projectRequest) {
        ProjectResponse project = projectService.createProject(projectRequest);
        return ResponseEntity.ok(new GenericResponse<>("Project created successfully", false, project));
    }

    /**
     * Get all projects of logged-in user
     */
    @GetMapping
    public ResponseEntity<GenericResponse<PaginatedProjectResponse>> getMyProjects(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size
    ) {

        Page<ProjectResponse> projectPage = projectService.getMyProjects(page, size);

        // Build response payload
        PaginatedProjectResponse listProjectResponse = new PaginatedProjectResponse();
        listProjectResponse.setProjects(projectPage.getContent());
        listProjectResponse.setCurrentPage(projectPage.getNumber() + 1);
        listProjectResponse.setTotalPages(projectPage.getTotalPages());
        listProjectResponse.setTotalElements(projectPage.getTotalElements());


        return ResponseEntity.ok(
                new GenericResponse<>("Projects fetched successfully", false, listProjectResponse)
        );
    }

    /**
     * Get all projects
     * */
    @GetMapping("/all")
    public ResponseEntity<GenericResponse<PaginatedProjectResponse>> getAllProjects(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size
    ) {

        Page<ProjectResponse> projectPage = projectService.getAllProjects(page, size);
        // Build response payload
        PaginatedProjectResponse listProjectResponse = new PaginatedProjectResponse();
        listProjectResponse.setProjects(projectPage.getContent());
        listProjectResponse.setCurrentPage(projectPage.getNumber() + 1);
        listProjectResponse.setTotalPages(projectPage.getTotalPages());
        listProjectResponse.setTotalElements(projectPage.getTotalElements());
        return ResponseEntity.ok(
                new GenericResponse<>("Projects fetched successfully", false, listProjectResponse)
        );
    }

    @GetMapping("/search")
    public ResponseEntity<GenericResponse<PaginatedProjectResponse>> searchProjects(
            @RequestParam(required = false) String searchText,
            @RequestParam(required = false) Instant dueDateRangeStart,
            @RequestParam(required = false) Instant dueDateRangeEnd,
            @RequestParam(required = false) Instant createdAtRangeStart,
            @RequestParam(required = false) Instant createdAtRangeEnd,
            @RequestParam(required = false) List<String> tags,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<ProjectResponse> projectPage = projectService.searchProjects(
                searchText,
                dueDateRangeStart,
                dueDateRangeEnd,
                createdAtRangeStart,
                createdAtRangeEnd,
                tags,
                page,
                size
        );
        // Build response payload
        PaginatedProjectResponse listProjectResponse = new PaginatedProjectResponse();
        listProjectResponse.setProjects(projectPage.getContent());
        listProjectResponse.setCurrentPage(projectPage.getNumber() + 1);
        listProjectResponse.setTotalPages(projectPage.getTotalPages());
        listProjectResponse.setTotalElements(projectPage.getTotalElements());
        return ResponseEntity.ok(
                new GenericResponse<>("Projects fetched successfully", false, listProjectResponse)
        );

    }

    /**
     * Get project by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<GenericResponse<ProjectResponse>> getProjectById(
            @PathVariable Long id
    ) {
        ProjectResponse project = projectService.getProjectById(id);
        return ResponseEntity.ok(new GenericResponse<>("Project fetched successfully", false, project));
    }

    @GetMapping("/{id}/assignees")
    public ResponseEntity<GenericResponse<PaginatedProjectAssigneeResponse>> getProjectAssignees(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "100") int size
    ) {
        Page<ProjectAssignee> assigneePage = projectService.getProjectAssignees(id, page, size);

        PaginatedProjectAssigneeResponse response = new PaginatedProjectAssigneeResponse();
        response.setProjectAssignees(assigneePage.getContent());
        response.setCurrentPage(assigneePage.getNumber() + 1);
        response.setTotalPages(assigneePage.getTotalPages());
        response.setTotalElements(assigneePage.getTotalElements());

        return ResponseEntity.ok(new GenericResponse<>("Project assignees fetched successfully", false, response));
    }

    /**
     * Update a project by ID
     */
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<GenericResponse<ProjectResponse>> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest projectRequest
    ) {
        ProjectResponse project = projectService.updateProject(id, projectRequest);
        return ResponseEntity.ok(new GenericResponse<>("Project updated successfully", false, project));
    }

    /**
     * Delete a project by ID
     */
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<GenericResponse<Void>> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.ok(new GenericResponse<>("Project deleted successfully", false));
    }
}
