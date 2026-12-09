import { useState, type FormEvent } from "react";
import logo from "../../assets/logo/fullWhiteLogo.svg";
import { login, type CmsStorageStatus } from "../../cms/api";
import { TOKEN_KEY } from "./shared";

export function StorageStatusBadge({ status }: { status: CmsStorageStatus | null }) {
    const label = !status
        ? "Checking storage..."
        : status.storage === "mysql" && status.database_connected
            ? "MySQL connected"
            : status.storage === "mysql"
                ? "MySQL issue"
                : "Using JSON storage";
    const state = !status
        ? "checking"
        : status.storage === "mysql" && status.database_connected
            ? "connected"
            : status.storage === "mysql"
                ? "error"
                : "json";
    return (
        <div className={`admin-storage-status ${state}`} title={status?.message || "Checking CMS storage"}>
            <span />
            <strong>{label}</strong>
        </div>
    );
}

export function Login({ onSuccess }: { onSuccess: (token: string) => void }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        try {
            setLoading(true);
            setError("");
            const token = await login(username, password);
            localStorage.setItem(TOKEN_KEY, token);
            onSuccess(token);
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="admin-login">
            <form className="admin-login-card" onSubmit={submit}>
                <img src={logo} alt="Core Istanbul" className="admin-login-logo" />
                <p>Content management dashboard</p>
                <label>Username<input value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
                <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
                {error && <div className="admin-alert">{error}</div>}
                <button className="admin-primary" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
            </form>
        </main>
    );
}
