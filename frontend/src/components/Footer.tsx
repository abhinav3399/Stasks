export default function Footer() {
  return (
    <footer className="bg-gray-200 text-gray-600 p-4 mt-auto">
      <div className="container mx-auto text-center">
        <p>&copy; {new Date().getFullYear()} STasks. All rights reserved.</p>
      </div>
    </footer>
  );
}
