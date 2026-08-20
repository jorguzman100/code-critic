// A deliberately crowded class for maintainability analysis
import java.util.ArrayList;
import java.util.List;

public class OrderProcessor {
    private String customerName;
    private String customerType;
    private String status;
    private double subtotal;
    private double discount;
    private double tax;
    private final List<Item> items = new ArrayList<>();

    public void addItem(String name, double price, int quantity) {
        items.add(new Item(name, price, quantity));
    }

    public double processOrder(boolean express, boolean international) {
        subtotal = 0;
        for (Item item : items) subtotal += item.price * item.quantity;

        if (customerType != null) {
            if (customerType.equals("student")) {
                if (subtotal > 100) discount = subtotal * 0.10;
                else discount = subtotal * 0.05;
            } else if (customerType.equals("business")) {
                if (subtotal > 1000) discount = subtotal * 0.20;
                else if (subtotal > 500) discount = subtotal * 0.15;
                else discount = 0;
            } else {
                discount = 0;
            }
        }

        tax = international ? subtotal * 0.25 : subtotal * 0.20;
        double shipping = express ? 25 : 5;
        status = "PROCESSED";
        return subtotal - discount + tax + shipping;
    }

    public double calculateStudentDiscount() {
        if (subtotal > 100) return subtotal * 0.10;
        return subtotal * 0.05;
    }

    public double calculateMemberDiscount() {
        if (subtotal > 100) return subtotal * 0.10;
        return subtotal * 0.05;
    }

    public String printSummary() {
        String result = "Customer: " + customerName + "\n";
        result += "Type: " + customerType + "\n";
        result += "Status: " + status + "\n";
        result += "Subtotal: " + subtotal + "\n";
        result += "Discount: " + discount + "\n";
        result += "Tax: " + tax + "\n";
        return result;
    }

    public void reset() {
        customerName = null;
        customerType = null;
        status = "NEW";
        subtotal = 0;
        discount = 0;
        tax = 0;
        items.clear();
    }

    public void setCustomerName(String name) { customerName = name; }
    public void setCustomerType(String type) { customerType = type; }

    private static class Item {
        private final String name;
        private final double price;
        private final int quantity;

        private Item(String name, double price, int quantity) {
            this.name = name;
            this.price = price;
            this.quantity = quantity;
        }
    }

    public static void main(String[] args) {
        OrderProcessor processor = new OrderProcessor();
        processor.setCustomerName("Ada");
        processor.setCustomerType("student");
        processor.addItem("Book", 30, 2);
        processor.addItem("Pen", 2, 5);
        System.out.println(processor.processOrder(true, false));
        System.out.println(processor.printSummary());
    }
}
// Maintainability evidence marker 096
// Maintainability evidence marker 097
// Maintainability evidence marker 098
// Maintainability evidence marker 099
// Maintainability evidence marker 100
// Maintainability evidence marker 101
// Maintainability evidence marker 102
// Maintainability evidence marker 103
// Maintainability evidence marker 104
// Maintainability evidence marker 105
// Maintainability evidence marker 106
// Maintainability evidence marker 107
// Maintainability evidence marker 108
// Maintainability evidence marker 109
// Maintainability evidence marker 110
// Maintainability evidence marker 111
// Maintainability evidence marker 112
// Maintainability evidence marker 113
// Maintainability evidence marker 114
// Maintainability evidence marker 115
// Maintainability evidence marker 116
// Maintainability evidence marker 117
// Maintainability evidence marker 118
// Maintainability evidence marker 119
// Maintainability evidence marker 120
// Maintainability evidence marker 121
// Maintainability evidence marker 122
// Maintainability evidence marker 123
// Maintainability evidence marker 124
// Maintainability evidence marker 125
// Maintainability evidence marker 126
// Maintainability evidence marker 127
// Maintainability evidence marker 128
// Maintainability evidence marker 129
// Maintainability evidence marker 130
