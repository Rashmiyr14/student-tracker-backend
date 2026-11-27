package backend.controller;

import backend.entity.Skill;
import backend.repository.SkillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    @Autowired
    private SkillRepository skillRepository;

    @PostMapping("/add")
    public Skill addSkill(@RequestBody Skill skill) {

        return skillRepository.save(skill);

    }

    @GetMapping("/{studentId}")
    public List<Skill> getSkills(@PathVariable Long studentId) {

        return skillRepository.findByStudentId(studentId);

    }

    @DeleteMapping("/{id}")
    public String deleteSkill(@PathVariable Long id) {

        skillRepository.deleteById(id);

        return "Skill Deleted";

    }
}