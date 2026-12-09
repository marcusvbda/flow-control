import { Link } from 'react-router'

export default function NotFound({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
      <p className="text-lg font-semibold">{message}</p>
      <Link to="/" className="text-brand hover:underline">
        Back to projects
      </Link>
    </div>
  )
}
