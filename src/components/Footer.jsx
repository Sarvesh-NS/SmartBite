export default function Footer({ connected }) {
  return (
    <footer className="footer">
      <p>© 2026 SmartBite | Restaurant Table Reservation &amp; Food Ordering</p>
      <p className="db-status">
        {connected
          ? 'Database Status: Connected to db.json (http://localhost:3000)'
          : 'Database Status: Not connected (Run: npm run server)'}
      </p>
    </footer>
  );
}
