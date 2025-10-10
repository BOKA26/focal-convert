export const Testimonials = () => {
  const testimonials = [
    {
      text: "Hyper simple, j'ai réservé en 1 minute.",
      author: "Aïcha K.",
      location: "Abidjan"
    },
    {
      text: "Hâte d'y être, l'offre vaut le coup.",
      author: "Serge D.",
      location: "Yopougon"
    }
  ];

  return (
    <section className="py-12 bg-card/30">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-card border border-border rounded-lg p-6"
            >
              <p className="text-lg mb-4 italic">"{testimonial.text}"</p>
              <p className="text-sm text-muted-foreground">
                — {testimonial.author}, {testimonial.location}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
