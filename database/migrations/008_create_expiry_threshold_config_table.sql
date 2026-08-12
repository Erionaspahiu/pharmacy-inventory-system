CREATE TABLE expiry_threshold_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    early_warning_days INT NOT NULL DEFAULT 180,
    warning_days INT NOT NULL DEFAULT 90,
    urgent_days INT NOT NULL DEFAULT 30,
    updated_by INT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

INSERT INTO expiry_threshold_config (early_warning_days, warning_days, urgent_days) 
VALUES (180, 90, 30);