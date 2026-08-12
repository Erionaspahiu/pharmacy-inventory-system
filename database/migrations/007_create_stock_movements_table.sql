CREATE TABLE stock_movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    batch_id INT NOT NULL,
    type ENUM('IN', 'OUT', 'DAMAGED', 'EXPIRED', 'RETURNED_TO_SUPPLIER') NOT NULL,
    quantity INT NOT NULL,
    reference_note VARCHAR(255) NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (batch_id) REFERENCES product_batches(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);