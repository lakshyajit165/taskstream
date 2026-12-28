package com.elkay.taskstream.project;

import com.elkay.taskstream.auth.repository.UserRepository;
import com.elkay.taskstream.config.AdminConfig;
import com.elkay.taskstream.project.payload.ProjectRequest;
import com.elkay.taskstream.project.repository.ProjectRepository;
import com.elkay.taskstream.task.model.TaskPriority;
import com.elkay.taskstream.task.model.TaskState;
import com.elkay.taskstream.task.model.TaskType;
import com.elkay.taskstream.task.payload.TaskRequest;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Set;

import static com.elkay.taskstream.utils.AuthTestUtils.getJwtToken;
import static com.elkay.taskstream.utils.ProjectTestUtils.createProjectAndGetId;
import static com.elkay.taskstream.utils.TaskTestUtils.createTaskRequest;
import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestInstance(TestInstance.Lifecycle.PER_CLASS) // Tells JUnit to create only one instance of the test
@Testcontainers
public class ProjectControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static String jwtTokenAdmin;
    private static String jwtTokenUser;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    private static final String ADMIN_EMAIL = "john.doe@gmail.com";
    private static final String USER_EMAIL = "jane.doe@gmail.com";

    @Container
    private static PostgreSQLContainer postgresqlContainer = (PostgreSQLContainer) new PostgreSQLContainer("postgres:17")
            .withDatabaseName("taskstreamdb")
            .withUsername("postgres")
            .withPassword("postgres123")
            .withStartupTimeout(Duration.ofMinutes(2));

    /**
     * the container starts immediately when the class is loaded,
     * before Spring Boot tries to initialize the ApplicationContext,
     * before @DynamicPropertySource runs, and before JUnit runs any test lifecycle logic.
     *
     * That means:
     *
     * ✔ postgresqlContainer.getJdbcUrl() is safe
     * ✔ Ports are mapped
     * ✔ Dynamic properties resolve correctly
     * ✔ ApplicationContext loads successfully
     *
     * This guarantees the PostgreSQL container is fully running when Spring Boot
     * reads the datasource properties.
     *
     * */
    static {
        postgresqlContainer.start();
    }

    @DynamicPropertySource
    static void setDatabaseProperties(DynamicPropertyRegistry registry) {
        // 1. Database Connection (Standard)
        registry.add("spring.datasource.url", postgresqlContainer::getJdbcUrl);
        registry.add("spring.datasource.username", postgresqlContainer::getUsername);
        registry.add("spring.datasource.password", postgresqlContainer::getPassword);
        registry.add("spring.jpa.database-platform", () -> "org.hibernate.dialect.PostgreSQLDialect");

        // 2. CRITICAL: Disable Hibernate DDL interference
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "none");

        // 3. CRITICAL: Configure Flyway for testing
        registry.add("spring.flyway.enabled", () -> "true"); // Ensure Flyway is active

        // Optional: Point to the location of your migration scripts
        registry.add("spring.flyway.locations", () -> "classpath:db/migration");
    }

    /**
     * mockMvc and objectMapper are no longer static. They’re autowired into the test class normally.
     * @BeforeAll is still static, but Spring allows us to inject beans into it by declaring parameters
     * */
    @BeforeAll
    void setUp(@Autowired MockMvc mockMvc,
                      @Autowired ObjectMapper objectMapper) {
        try {
            AdminConfig.setAdminEmails(
                    List.of(ADMIN_EMAIL)
            );
            jwtTokenAdmin = getJwtToken(mockMvc, objectMapper, ADMIN_EMAIL);
            jwtTokenUser = getJwtToken(mockMvc, objectMapper, USER_EMAIL);
        } catch (Exception e) {
            System.out.println("Error setting up users");
        }
    }

    @BeforeEach
    void clearData() {
        projectRepository.deleteAll();
    }

    @Test
    void testPostgresContainerRunning() {
        assertThat(postgresqlContainer.isRunning()).isTrue();
    }

    @Test
    void getProjectAssignees_Success_ReturnsDistinctAssignees() throws Exception {
        Long projectId = createProjectAndGetId(mockMvc, objectMapper, jwtTokenAdmin);
        Long adminId = userRepository.findByEmail(ADMIN_EMAIL).orElseThrow().getId();
        Long userId = userRepository.findByEmail(USER_EMAIL).orElseThrow().getId();

        createTaskForAssignee(projectId, adminId);
        createTaskForAssignee(projectId, adminId);
        createTaskForAssignee(projectId, userId);

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/assignees")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .param("page", "1")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Project assignees fetched successfully"))
                .andExpect(jsonPath("$.data.projectAssignees.length()").value(2))
                .andExpect(jsonPath("$.data.projectAssignees[*].id", org.hamcrest.Matchers.containsInAnyOrder(adminId.intValue(), userId.intValue())))
                .andExpect(jsonPath("$.data.projectAssignees[*].name").isNotEmpty())
                .andExpect(jsonPath("$.data.totalElements").value(2));
    }

    @Test
    void getProjectAssignees_Failure_WhenProjectDoesNotExist() throws Exception {
        mockMvc.perform(get("/api/v1/projects/" + Long.MAX_VALUE + "/assignees")
                        .header("Authorization", "Bearer " + jwtTokenAdmin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"))
                .andExpect(jsonPath("$.error").value(Boolean.TRUE));
    }

    private void createTaskForAssignee(Long projectId, Long assigneeId) throws Exception {
        TaskRequest request = createTaskRequest(projectId, assigneeId, "Assignee endpoint test task", "Test description",
                TaskState.NEW, TaskPriority.MEDIUM, TaskType.FEATURE);

        mockMvc.perform(post("/api/v1/tasks/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    // ===================== CREATE PROJECT =====================

    @Test
    void createProject_Success() throws Exception {
        ProjectRequest request = new ProjectRequest();
        request.setTitle("My Project");
        request.setDescription("Description");
        request.setDueDate(LocalDateTime.now().plusDays(7).atZone(ZoneId.systemDefault())
                .toInstant());
        request.setTags(Set.of("tag1", "tag2"));

        mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Project created successfully"))
                .andExpect(jsonPath("$.error").value(Boolean.FALSE))
                .andExpect(jsonPath("$.data.id").exists());
    }

    @Test
    void createProject_ShouldFail_WhenNoJwt() throws Exception {
        ProjectRequest request = new ProjectRequest();
        request.setTitle("Project Without JWT");
        request.setDescription("Desc");
        request.setDueDate(LocalDateTime.now().plusDays(5).atZone(ZoneId.systemDefault())
                .toInstant());
        request.setTags(Set.of("tag"));

        mockMvc.perform(post("/api/v1/projects/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createProject_ShouldFail_WhenCreatedByNonAdmin() throws Exception {
        ProjectRequest request = new ProjectRequest();
        request.setTitle("Project created by non admin");
        request.setDescription("Desc");
        request.setDueDate(LocalDateTime.now().plusDays(5).atZone(ZoneId.systemDefault())
                .toInstant());
        request.setTags(Set.of("tag"));

        mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenUser)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("true"))
                .andExpect(jsonPath("$.message").value("User not authorized to perform this action"));
    }

    // ===================== GET PROJECTS =====================

    @Test
    void getMyProjects_Success_WithPagination() throws Exception {
        // Create a project first
        ProjectRequest request = new ProjectRequest();
        request.setTitle("Paginated Project");
        request.setDescription("Desc");
        request.setDueDate(LocalDateTime.now().plusDays(5).atZone(ZoneId.systemDefault())
                .toInstant());
        request.setTags(Set.of("tag1"));

        // create project(by admin)
        mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());

        // get projects (for a normal user)
        mockMvc.perform(get("/api/v1/projects?page=1&size=5")
                        .header("Authorization", "Bearer " + jwtTokenUser))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.projects").isArray())
                .andExpect(jsonPath("$.data.currentPage", is(1)))
                .andExpect(jsonPath("$.data.totalPages").isNumber());
    }

    @Test
    void getMyProjects_ShouldFail_WhenInvalidPageSize() throws Exception {
        mockMvc.perform(get("/api/v1/projects?page=1&size=20")
                        .header("Authorization", "Bearer " + jwtTokenUser))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Page size must be between 1 and 10"))
                .andExpect(jsonPath("$.error").value(Boolean.TRUE));
    }

    @Test
    void getAllProjects_Success_WithPagination() throws Exception {
        // create a project by current user
        ProjectRequest request = new ProjectRequest();
        request.setTitle("Global Project");
        request.setDescription("Some description");
        request.setDueDate(LocalDateTime.now().plusDays(4).atZone(ZoneId.systemDefault())
                .toInstant());
        request.setTags(Set.of("tag1"));

        mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/projects/all?page=1&size=5")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)) // can be jwtTokenUser too
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Projects fetched successfully"))
                .andExpect(jsonPath("$.error").value(Boolean.FALSE))
                .andExpect(jsonPath("$.data.projects").isArray())
                .andExpect(jsonPath("$.data.currentPage", is(1)))
                .andExpect(jsonPath("$.data.totalPages").isNumber())
                .andExpect(jsonPath("$.data.totalElements").isNumber())
                // assert isEditable flag for the first project
                .andExpect(jsonPath("$.data.projects[0].additionalParams.isEditable").value(true));
    }

    @Test
    void getAllProjects_ShouldFail_WhenInvalidPageSize() throws Exception {
        mockMvc.perform(get("/api/v1/projects/all?page=1&size=50")
                        .header("Authorization", "Bearer " + jwtTokenUser))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Page size must be between 1 and 10"))
                .andExpect(jsonPath("$.error").value(Boolean.TRUE));
    }

    @Test
    void searchProjects_Success_WithPagination() throws Exception {
        // create 2 projects by current user
        ProjectRequest reactProjectRequest = new ProjectRequest();
        reactProjectRequest.setTitle("React Project");
        reactProjectRequest.setDescription("React project description");
        reactProjectRequest.setDueDate(LocalDateTime.now().plusDays(4).atZone(ZoneId.systemDefault())
                .toInstant());
        reactProjectRequest.setTags(Set.of("React.js"));

        mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reactProjectRequest)))
                .andExpect(status().isOk());

        ProjectRequest javaProjectRequest = new ProjectRequest();
        javaProjectRequest.setTitle("Java Project");
        javaProjectRequest.setDescription("Java project description");
        javaProjectRequest.setDueDate(LocalDateTime.now().plusDays(4).atZone(ZoneId.systemDefault())
                .toInstant());
        javaProjectRequest.setTags(Set.of("Java"));

        mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(javaProjectRequest)))
                .andExpect(status().isOk());

        // default api request(without filters)
        mockMvc.perform(get("/api/v1/projects/search?page=1&size=1")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)) // can be jwtTokenUser too
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Projects fetched successfully"))
                .andExpect(jsonPath("$.error").value(Boolean.FALSE))
                .andExpect(jsonPath("$.data.projects").isArray())
                .andExpect(jsonPath("$.data.currentPage", is(1)))
                .andExpect(jsonPath("$.data.totalPages").isNumber())
                .andExpect(jsonPath("$.data.totalPages", is(2)))
                .andExpect(jsonPath("$.data.totalElements").isNumber());

        // api request with search text
        mockMvc.perform(get("/api/v1/projects/search?searchText=react&page=1&size=1")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)) // can be jwtTokenUser too
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Projects fetched successfully"))
                .andExpect(jsonPath("$.error").value(Boolean.FALSE))
                .andExpect(jsonPath("$.data.projects").isArray())
                .andExpect(jsonPath("$.data.currentPage", is(1)))
                .andExpect(jsonPath("$.data.totalPages").isNumber())
                .andExpect(jsonPath("$.data.totalPages", is(1)))
                .andExpect(jsonPath("$.data.totalElements").isNumber());
    }

    @Test
    void getProjectById_Success() throws Exception {
        ProjectRequest createRequest = new ProjectRequest();
        createRequest.setTitle("Get Project by id");
        createRequest.setDescription("Project description");
        createRequest.setDueDate(LocalDateTime.now().plusDays(3).withHour(0).withMinute(0).withSecond(0).withNano(0).atZone(ZoneId.systemDefault())
                .toInstant());
        createRequest.setTags(Set.of("tag1"));

        // create project
        String createResponse = mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        long projectId = objectMapper.readTree(createResponse).path("data").path("id").asLong();

        // format with seconds
        String expectedDueDate = createRequest.getDueDate().toString();

        mockMvc.perform(get("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + jwtTokenUser))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Project fetched successfully"))
                .andExpect(jsonPath("$.data.id").value(projectId))
                .andExpect(jsonPath("$.data.title").value("Get Project by id"))
                .andExpect(jsonPath("$.data.description").value("Project description"))
                .andExpect(jsonPath("$.data.dueDate").value(expectedDueDate))
                .andExpect(jsonPath("$.data.tags").isArray())
                .andExpect(jsonPath("$.data.tags[0]").value("tag1"));
    }

    @Test
    void getProjectById_ShouldFail_WhenIdIsInvalid() throws Exception {
        long projectId = 234234;
        mockMvc.perform(get("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + jwtTokenUser))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("true"))
                .andExpect(jsonPath("$.message").value("Project not found"));
    }


    // ===================== UPDATE PROJECT =====================

    @Test
    void updateProject_Success() throws Exception {
        ProjectRequest createRequest = new ProjectRequest();
        createRequest.setTitle("Old Title");
        createRequest.setDescription("Old Desc");
        createRequest.setDueDate(LocalDateTime.now().plusDays(3).atZone(ZoneId.systemDefault())
                .toInstant());
        createRequest.setTags(Set.of("tag1"));

        // create projects
        String createResponse = mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        Long projectId = objectMapper.readTree(createResponse).path("data").path("id").asLong();

        ProjectRequest updateRequest = new ProjectRequest();
        updateRequest.setTitle("Updated Title");
        updateRequest.setDescription("Updated Desc");
        updateRequest.setDueDate(LocalDateTime.now().plusDays(10).atZone(ZoneId.systemDefault())
                .toInstant());
        updateRequest.setTags(Set.of("tag2", "tag3"));

        // update project
        mockMvc.perform(put("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Project updated successfully"))
                .andExpect(jsonPath("$.data.title").value("Updated Title"));
    }

    @Test
    void updateProject_ShouldFail_WhenProjectNotFound() throws Exception {
        ProjectRequest updateRequest = new ProjectRequest();
        updateRequest.setTitle("Title");
        updateRequest.setDescription("Desc");
        updateRequest.setDueDate(LocalDateTime.now().plusDays(2).atZone(ZoneId.systemDefault())
                .toInstant());
        updateRequest.setTags(Set.of("tag"));

        mockMvc.perform(put("/api/v1/projects/9999")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"))
                .andExpect(jsonPath("$.error").value(Boolean.TRUE));
    }

    // ===================== DELETE PROJECT =====================

    @Test
    void deleteProject_Success() throws Exception {
        ProjectRequest request = new ProjectRequest();
        request.setTitle("Delete Project");
        request.setDescription("Desc");
        request.setDueDate(LocalDateTime.now().plusDays(5).atZone(ZoneId.systemDefault())
                .toInstant());
        request.setTags(Set.of("tag1"));

        // create project
        String response = mockMvc.perform(post("/api/v1/projects/create")
                        .header("Authorization", "Bearer " + jwtTokenAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andReturn().getResponse().getContentAsString();

        // delete project
        Long projectId = objectMapper.readTree(response).path("data").path("id").asLong();

        mockMvc.perform(delete("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + jwtTokenAdmin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Project deleted successfully"))
                .andExpect(jsonPath("$.error").value(Boolean.FALSE));
    }

    @Test
    void deleteProject_ShouldFail_WhenNotFound() throws Exception {
        mockMvc.perform(delete("/api/v1/projects/9999")
                        .header("Authorization", "Bearer " + jwtTokenAdmin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"))
                .andExpect(jsonPath("$.error").value(Boolean.TRUE));
    }

}
