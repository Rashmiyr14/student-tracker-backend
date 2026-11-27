
package backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String certificateName;

    private String fileName;

    private String filePath;

    @Column(columnDefinition = "LONGTEXT")
    private String extractedText;

    private Long studentId;
}
