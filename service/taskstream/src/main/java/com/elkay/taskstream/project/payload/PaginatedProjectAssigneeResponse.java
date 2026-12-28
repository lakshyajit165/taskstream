package com.elkay.taskstream.project.payload;

import java.util.List;

public class PaginatedProjectAssigneeResponse {

    private List<ProjectAssignee> projectAssignees;
    private int currentPage;
    private int totalPages;
    private long totalElements;

    public PaginatedProjectAssigneeResponse() {
    }

    public PaginatedProjectAssigneeResponse(List<ProjectAssignee> projectAssignees, int currentPage, int totalPages, long totalElements) {
        this.projectAssignees = projectAssignees;
        this.currentPage = currentPage;
        this.totalPages = totalPages;
        this.totalElements = totalElements;
    }

    public List<ProjectAssignee> getProjectAssignees() {
        return projectAssignees;
    }

    public void setProjectAssignees(List<ProjectAssignee> projectAssignees) {
        this.projectAssignees = projectAssignees;
    }

    public int getCurrentPage() {
        return currentPage;
    }

    public void setCurrentPage(int currentPage) {
        this.currentPage = currentPage;
    }

    public int getTotalPages() {
        return totalPages;
    }

    public void setTotalPages(int totalPages) {
        this.totalPages = totalPages;
    }

    public long getTotalElements() {
        return totalElements;
    }

    public void setTotalElements(long totalElements) {
        this.totalElements = totalElements;
    }
}
