// Valid Rust outside the current supported detection languages
#[derive(Debug, Clone)]
struct Product {
    id: u32,
    name: String,
    price_cents: u32,
}

impl Product {
    fn new(id: u32, name: &str, price_cents: u32) -> Self {
        Self { id, name: name.to_string(), price_cents }
    }

    fn display_price(&self) -> String {
        format!("{}.{:02}", self.price_cents / 100, self.price_cents % 100)
    }
}

fn total_price(products: &[Product]) -> u32 {
    products.iter().map(|product| product.price_cents).sum()
}

fn find_product(products: &[Product], wanted_id: u32) -> Option<&Product> {
    products.iter().find(|product| product.id == wanted_id)
}

fn main() {
    let products = vec![
        Product::new(1, "Notebook", 899),
        Product::new(2, "Book", 2499),
        Product::new(3, "Pen", 199),
    ];
    println!("Total: {}", total_price(&products));
    if let Some(product) = find_product(&products, 2) {
        println!("{} costs {}", product.name, product.display_price());
    }
}
// Unsupported-language evidence marker 038
// Unsupported-language evidence marker 039
// Unsupported-language evidence marker 040
// Unsupported-language evidence marker 041
// Unsupported-language evidence marker 042
// Unsupported-language evidence marker 043
// Unsupported-language evidence marker 044
// Unsupported-language evidence marker 045
// Unsupported-language evidence marker 046
// Unsupported-language evidence marker 047
// Unsupported-language evidence marker 048
// Unsupported-language evidence marker 049
// Unsupported-language evidence marker 050
// Unsupported-language evidence marker 051
// Unsupported-language evidence marker 052
// Unsupported-language evidence marker 053
// Unsupported-language evidence marker 054
// Unsupported-language evidence marker 055
// Unsupported-language evidence marker 056
// Unsupported-language evidence marker 057
// Unsupported-language evidence marker 058
// Unsupported-language evidence marker 059
// Unsupported-language evidence marker 060
// Unsupported-language evidence marker 061
// Unsupported-language evidence marker 062
// Unsupported-language evidence marker 063
// Unsupported-language evidence marker 064
// Unsupported-language evidence marker 065
// Unsupported-language evidence marker 066
// Unsupported-language evidence marker 067
// Unsupported-language evidence marker 068
// Unsupported-language evidence marker 069
// Unsupported-language evidence marker 070
// Unsupported-language evidence marker 071
// Unsupported-language evidence marker 072
// Unsupported-language evidence marker 073
// Unsupported-language evidence marker 074
// Unsupported-language evidence marker 075
// Unsupported-language evidence marker 076
// Unsupported-language evidence marker 077
// Unsupported-language evidence marker 078
// Unsupported-language evidence marker 079
// Unsupported-language evidence marker 080
// Unsupported-language evidence marker 081
// Unsupported-language evidence marker 082
// Unsupported-language evidence marker 083
// Unsupported-language evidence marker 084
// Unsupported-language evidence marker 085
// Unsupported-language evidence marker 086
// Unsupported-language evidence marker 087
// Unsupported-language evidence marker 088
// Unsupported-language evidence marker 089
// Unsupported-language evidence marker 090
// Unsupported-language evidence marker 091
// Unsupported-language evidence marker 092
// Unsupported-language evidence marker 093
// Unsupported-language evidence marker 094
// Unsupported-language evidence marker 095
// Unsupported-language evidence marker 096
// Unsupported-language evidence marker 097
// Unsupported-language evidence marker 098
// Unsupported-language evidence marker 099
// Unsupported-language evidence marker 100
// Unsupported-language evidence marker 101
// Unsupported-language evidence marker 102
// Unsupported-language evidence marker 103
// Unsupported-language evidence marker 104
// Unsupported-language evidence marker 105
// Unsupported-language evidence marker 106
// Unsupported-language evidence marker 107
// Unsupported-language evidence marker 108
// Unsupported-language evidence marker 109
// Unsupported-language evidence marker 110
// Unsupported-language evidence marker 111
// Unsupported-language evidence marker 112
// Unsupported-language evidence marker 113
// Unsupported-language evidence marker 114
// Unsupported-language evidence marker 115
// Unsupported-language evidence marker 116
// Unsupported-language evidence marker 117
// Unsupported-language evidence marker 118
// Unsupported-language evidence marker 119
// Unsupported-language evidence marker 120
