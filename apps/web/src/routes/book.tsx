import { BookingForm } from "@/components/booking/BookingForm";
import { createFileRoute } from "@tanstack/react-router";


export const Route = createFileRoute("/book")({
  component: BookPage,
});

function BookPage() {
  return (
    <main className="min-h-dvh bg-background pt-24 pb-16 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <BookingForm />
      </div>
    </main>
  );
}
