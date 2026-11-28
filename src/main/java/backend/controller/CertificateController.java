
package backend.controller;

import backend.entity.Certificate;
import backend.repository.CertificateRepository;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/certificates")
@CrossOrigin(origins = "*")
public class CertificateController {

    @Autowired
    private CertificateRepository certificateRepository;

    private final String uploadDir = "uploads/certificates/";

    // Upload PDF and extract its text
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Certificate uploadCertificate(
            @RequestParam("file") MultipartFile file,
            @RequestParam("certificateName") String certificateName,
            @RequestParam("studentId") Long studentId) throws IOException {

        if (file.isEmpty()) {
            throw new IllegalArgumentException("Please select a PDF file");
        }

        if (file.getOriginalFilename() == null ||
                !file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("Only PDF files are allowed");
        }

        Files.createDirectories(Paths.get(uploadDir));

        String storedFileName = UUID.randomUUID() + ".pdf";
        Path filePath = Paths.get(uploadDir, storedFileName);

        file.transferTo(filePath);

        String extractedText;

        try (var document = Loader.loadPDF(filePath.toFile())) {
            PDFTextStripper pdfStripper = new PDFTextStripper();
            extractedText = pdfStripper.getText(document);
        }

        Certificate certificate = new Certificate();

        certificate.setCertificateName(certificateName);
        certificate.setFileName(file.getOriginalFilename());
        certificate.setFilePath(filePath.toString());
        certificate.setExtractedText(extractedText);
        certificate.setStudentId(studentId);

        return certificateRepository.save(certificate);
    }

    // View certificates of a student
    @GetMapping("/{studentId}")
    public List<Certificate> getCertificates(@PathVariable Long studentId) {
        return certificateRepository.findByStudentId(studentId);
    }

    // View original PDF in browser
    @GetMapping(value = "/view/{id}", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<Resource> viewCertificate(@PathVariable Long id)
            throws IOException {

        Certificate certificate = certificateRepository.findById(id)
                .orElse(null);

        if (certificate == null || certificate.getFilePath() == null) {
            return ResponseEntity.notFound().build();
        }

        Path filePath = Paths.get(certificate.getFilePath());

        if (!Files.exists(filePath) || !Files.isRegularFile(filePath)) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(filePath);

        String fileName = certificate.getFileName() == null
                ? "certificate.pdf"
                : certificate.getFileName().replaceAll("[\\r\\n\"\\\\]", "_");

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + fileName + "\"")
                .body(resource);
    }

    // Delete certificate
    @DeleteMapping("/{id}")
    public String deleteCertificate(@PathVariable Long id) throws IOException {

        Certificate certificate = certificateRepository.findById(id).orElse(null);

        if (certificate == null) {
            return "Certificate not found";
        }

        if (certificate.getFilePath() != null) {
            Files.deleteIfExists(Paths.get(certificate.getFilePath()));
        }

        certificateRepository.delete(certificate);

        return "Certificate deleted successfully";
    }
}
