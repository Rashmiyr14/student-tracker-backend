package backend.controller;

import backend.entity.LoginRequest;
import backend.entity.Student;
import backend.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @GetMapping("/test")
    public String test() {
        return "Backend Working!";
    }

    @PostMapping("/register")
    public Student registerStudent(@RequestBody Student student) {

        return studentRepository.save(student);

    }

    @PostMapping("/login")
    public String login(@RequestBody LoginRequest loginRequest) {

        Optional<Student> student =
                studentRepository.findByEmail(loginRequest.getEmail());

        if (student.isPresent() &&
                student.get().getPassword().equals(loginRequest.getPassword())) {

            return "Login Successful";
        }

        return "Invalid Credentials";
    }
}