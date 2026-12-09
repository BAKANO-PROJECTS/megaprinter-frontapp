// Categorías del catálogo de respaldo. Los `_id` son slugs.
const category = (name: string, slug: string) => ({ _id: slug, name, slug })

export const categories = {
  "Laptops": category("Laptops", "laptops"),
  "All in One": category("All in One", "all-in-one"),
  "Monitores": category("Monitores", "monitores"),
  "Cámaras exterior": category("Cámaras exterior", "camaras-exterior"),
  "Cámaras interior": category("Cámaras interior", "camaras-interior"),
  "Impresoras": category("Impresoras", "impresoras"),
}
