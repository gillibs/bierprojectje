export default function OfflinePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-2xl font-bold mb-4">You're Offline</h1>
      <p className="text-muted-foreground mb-4">
        It looks like you're not connected to the internet.
      </p>
      <p className="text-sm text-muted-foreground">
        Check your connection and try again.
      </p>
    </div>
  );
}