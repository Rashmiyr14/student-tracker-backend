package backend.controller;

import backend.entity.Project;
import backend.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectRepository projectRepository;

    @PostMapping("/add")
    public Project addProject(@RequestBody Project project) {

        return projectRepository.save(project);

    }

    @GetMapping("/{studentId}")
    public List<Project> getProjects(@PathVariable Long studentId) {

        return projectRepository.findByStudentId(studentId);

    }

    @DeleteMapping("/{id}")
    public String deleteProject(@PathVariable Long id) {

        projectRepository.deleteById(id);

        return "Project Deleted";

    }
}