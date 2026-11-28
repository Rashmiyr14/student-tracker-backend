
package backend.controller;

import backend.entity.Internship;
import backend.repository.InternshipRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internships")
@CrossOrigin(origins = "http://localhost:5173")
public class InternshipController {

    @Autowired
    private InternshipRepository internshipRepository;

    // Add internship
    @PostMapping("/add")
    public Internship addInternship(@RequestBody Internship internship) {
        return internshipRepository.save(internship);
    }

    // Get internships by student ID
    @GetMapping("/{studentId}")
    public List<Internship> getInternships(@PathVariable Long studentId) {
        return internshipRepository.findByStudentId(studentId);
    }

    // Update internship
    @PutMapping("/{id}")
    public Internship updateInternship(
            @PathVariable Long id,
            @RequestBody Internship updatedInternship) {

        return internshipRepository.findById(id).map(internship -> {

            internship.setCompanyName(updatedInternship.getCompanyName());
            internship.setRole(updatedInternship.getRole());
            internship.setDuration(updatedInternship.getDuration());

            return internshipRepository.save(internship);

        }).orElse(null);
    }

    // Delete internship
    @DeleteMapping("/{id}")
    public String deleteInternship(@PathVariable Long id) {
        internshipRepository.deleteById(id);
        return "Internship Deleted";
    }
}

