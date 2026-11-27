package backend.controller;

import backend.entity.Internship;
import backend.repository.InternshipRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internships")
public class InternshipController {

    @Autowired
    private InternshipRepository internshipRepository;

    @PostMapping("/add")
    public Internship addInternship(@RequestBody Internship internship) {

        return internshipRepository.save(internship);

    }

    @GetMapping("/{studentId}")
    public List<Internship> getInternships(@PathVariable Long studentId) {

        return internshipRepository.findByStudentId(studentId);

    }

    @DeleteMapping("/{id}")
    public String deleteInternship(@PathVariable Long id) {

        internshipRepository.deleteById(id);

        return "Internship Deleted";

    }
}