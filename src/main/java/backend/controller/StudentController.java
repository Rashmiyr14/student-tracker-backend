
package backend.controller;

import backend.entity.LoginRequest;
import backend.entity.Student;
import backend.repository.StudentRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping("/test")
    public String test() {
        return "Backend Working!";
    }

    // Register a new student
    @PostMapping("/register")
    public Student registerStudent(@RequestBody Student student) {
        return studentRepository.save(student);
    }

    // Student login
   @PostMapping("/login")
public ResponseEntity<Map<String, Object>> login(
        @RequestBody LoginRequest loginRequest) {

    Optional<Student> student =
            studentRepository.findByEmail(loginRequest.getEmail());

    if (student.isPresent() &&
            student.get().getPassword().equals(loginRequest.getPassword())) {

        return ResponseEntity.ok(Map.of(
                "message", "Login Successful",
                "id", student.get().getId()
        ));
    }

    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(Map.of("message", "Invalid Credentials"));
}
    // Get student profile
    @GetMapping("/{id}")
    public Student getStudent(@PathVariable Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    // Update student profile
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @RequestBody Student updatedStudent) {

        return studentRepository.findById(id).map(student -> {

            student.setName(updatedStudent.getName());
            student.setUsn(updatedStudent.getUsn());
            student.setEmail(updatedStudent.getEmail());
            student.setBranch(updatedStudent.getBranch());
            student.setSemester(updatedStudent.getSemester());

            return studentRepository.save(student);

        }).orElse(null);
    }
}

