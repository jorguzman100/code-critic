// Select Maintainability to inspect structure, naming, complexity, dependencies, and refactoring

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

class OrderWorkflow {
    private final Map<String, Integer> stock = new HashMap<>();
    private final List<String> auditLog = new ArrayList<>();

    public OrderWorkflow() {
        stock.put("keyboard", 12);
        stock.put("monitor", 8);
        stock.put("mouse", 25);
    }

    public Result process(Map<String, Object> payload) {
        List<String> errors = new ArrayList<>();
        String customerId = text(payload.get("customerId"));
        String sku = text(payload.get("sku"));
        int quantity = number(payload.get("quantity"));
        String country = text(payload.get("country"));
        String delivery = text(payload.get("delivery"));
        boolean newsletter = flag(payload.get("newsletter"));

        if (customerId.isBlank()) {
            errors.add("Customer is required");
        }

        if (sku.isBlank()) {
            errors.add("Product is required");
        }

        if (quantity < 1 || quantity > 20) {
            errors.add("Quantity must be between 1 and 20");
        }

        if (!country.equals("EE") && !country.equals("FI") && !country.equals("LV")) {
            errors.add("Delivery country is not supported");
        }

        if (!delivery.equals("standard") && !delivery.equals("express")) {
            errors.add("Delivery method is not supported");
        }

        Integer available = stock.get(sku);

        if (available == null) {
            errors.add("Product was not found");
        } else if (available < quantity) {
            errors.add("Not enough stock");
        }

        if (!errors.isEmpty()) {
            auditLog.add(LocalDateTime.now() + " rejected " + customerId + " " + errors);
            return new Result(false, null, errors, 0);
        }

        double unitPrice;

        if (sku.equals("keyboard")) {
            unitPrice = 95;
        } else if (sku.equals("monitor")) {
            unitPrice = 280;
        } else {
            unitPrice = 45;
        }

        double shipping = 0;

        if (delivery.equals("express")) {
            if (country.equals("EE")) {
                shipping = 12;
            } else if (country.equals("FI")) {
                shipping = 24;
            } else {
                shipping = 18;
            }
        } else {
            if (country.equals("EE")) {
                shipping = 5;
            } else if (country.equals("FI")) {
                shipping = 10;
            } else {
                shipping = 8;
            }
        }

        double subtotal = unitPrice * quantity;
        double discount = 0;

        if (quantity >= 10) {
            discount = subtotal * 0.12;
        } else if (quantity >= 5) {
            discount = subtotal * 0.06;
        }

        double taxableAmount = subtotal - discount + shipping;
        double tax = country.equals("EE") ? taxableAmount * 0.22 : taxableAmount * 0.24;
        double total = taxableAmount + tax;
        String orderId = UUID.randomUUID().toString();

        stock.put(sku, available - quantity);
        auditLog.add(LocalDateTime.now() + " completed " + orderId + " total=" + total);

        if (newsletter) {
            auditLog.add(LocalDateTime.now() + " newsletter " + customerId);
        }

        return new Result(true, orderId, List.of(), total);
    }

    private String text(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    private int number(Object value) {
        try {
            return Integer.parseInt(text(value));
        } catch (NumberFormatException error) {
            return 0;
        }
    }

    private boolean flag(Object value) {
        return Boolean.parseBoolean(text(value));
    }

    public List<String> getAuditLog() {
        return List.copyOf(auditLog);
    }

    public record Result(
        boolean successful,
        String orderId,
        List<String> errors,
        double total
    ) {}

    public static void main(String[] args) {
        OrderWorkflow workflow = new OrderWorkflow();
        Map<String, Object> request = new HashMap<>();
        request.put("customerId", "customer-100");
        request.put("sku", "keyboard");
        request.put("quantity", 2);
        request.put("country", "EE");
        request.put("delivery", "express");
        request.put("newsletter", true);

        Result result = workflow.process(request);
        System.out.println(result);
        System.out.println(workflow.getAuditLog());
    }
}
