import DoctorsShowcaseSection from '../components/DoctorsShowcaseSection';

export default function DoctorsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <DoctorsShowcaseSection
        title="Available Doctors & Slots (15 Specialists)"
        subtitle="Select a doctor to view real-time slot availability and book."
        ensureFifteen={true}
      />
    </div>
  );
}