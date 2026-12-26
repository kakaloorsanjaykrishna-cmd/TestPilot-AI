
"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  UserCircle,
  Server,
  Globe,
  Bell,
  Monitor,
  RefreshCw,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Clock,
  Play,
} from "lucide-react";

import Sidebar from "@/src/components/Sidebar";
import Header from "@/src/components/Header";
import { checkBackendHealth } from "@/src/services/api";

type SettingsState = {
  profileName: string;
  email: string;
  role: string;
  browser: string;
  headless: boolean;
  timeout: number;
  retries: number;
  defaultPriority: string;
  emailNotifications: boolean;
  executionNotifications: boolean;
  failureNotifications: boolean;
  compactMode: boolean;
};

const defaultSettings: SettingsState = {
  profileName: "QA Engineer",
  email: "qa@example.com",
  role: "Administrator",
  browser: "chromium",
  headless: false,
  timeout: 30000,
  retries: 1,
  defaultPriority: "medium",
  emailNotifications: true,
  executionNotifications: true,
  failureNotifications: true,
  compactMode: false,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "connected" | "disconnected"
  >("checking");

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  async function checkConnection() {
    try {
      await checkBackendHealth();
      setBackendStatus("connected");
    } catch {
      setBackendStatus("disconnected");
    }
  }

  useEffect(() => {
    checkConnection();
  }, []);

  function updateSetting<K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaveMessage("");
  }

  function saveSettings() {
    setSaving(true);

    try {
      localStorage.setItem(
        "testpilot-frontend-settings",
        JSON.stringify(settings)
      );

      setSaveMessage("Your preferences have been saved in this browser.");
    } catch (error) {
      console.error("Settings save error:", error);
      setSaveMessage("Unable to save settings in this browser.");
    } finally {
      setSaving(false);
    }
  }

  function resetSettings() {
    setSettings(defaultSettings);
    setSaveMessage("Default settings restored. Save to apply them.");
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="dashboard-content settings-page">
          <div className="settings-heading">
            <div>
              <div className="settings-title-icon">
                <Settings size={25} />
              </div>

              <h1>Settings</h1>
              <p>
                Manage your TestPilot AI profile, application preferences
                and testing configuration.
              </p>
            </div>

            <div className="settings-heading-actions">
              <button
                className="settings-reset-button"
                onClick={resetSettings}
              >
                Reset Defaults
              </button>

              <button
                className="settings-save-button"
                onClick={saveSettings}
                disabled={saving}
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </div>

          {saveMessage && (
            <div className="settings-save-message">
              <CheckCircle2 size={17} />
              {saveMessage}
            </div>
          )}

          <div className="settings-layout">
            <div className="settings-main-column">

              {/* PROFILE */}

              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="settings-section-icon blue">
                    <UserCircle size={21} />
                  </div>

                  <div>
                    <h2>Profile Information</h2>
                    <p>Manage your account information.</p>
                  </div>
                </div>

                <div className="settings-profile">
                  <div className="settings-avatar">
                    <UserCircle size={43} />
                  </div>

                  <div>
                    <h3>{settings.profileName}</h3>
                    <p>{settings.role}</p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label>Display Name</label>
                    <input
                      value={settings.profileName}
                      onChange={(event) =>
                        updateSetting("profileName", event.target.value)
                      }
                      placeholder="Enter your name"
                    />
                  </div>

                  <div className="settings-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(event) =>
                        updateSetting("email", event.target.value)
                      }
                      placeholder="Enter email address"
                    />
                  </div>

                  <div className="settings-field">
                    <label>Account Role</label>
                    <input value={settings.role} disabled />
                  </div>
                </div>
              </section>

              {/* BROWSER AUTOMATION */}

              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="settings-section-icon purple">
                    <Globe size={21} />
                  </div>

                  <div>
                    <h2>Browser Automation</h2>
                    <p>Configure browser execution preferences.</p>
                  </div>
                </div>

                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label>Default Browser</label>
                    <select
                      value={settings.browser}
                      onChange={(event) =>
                        updateSetting("browser", event.target.value)
                      }
                    >
                      <option value="chromium">Chromium</option>
                      <option value="firefox">Firefox</option>
                      <option value="webkit">WebKit</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>Execution Timeout (milliseconds)</label>
                    <select
                      value={settings.timeout}
                      onChange={(event) =>
                        updateSetting("timeout", Number(event.target.value))
                      }
                    >
                      <option value={10000}>10 seconds</option>
                      <option value={30000}>30 seconds</option>
                      <option value={60000}>60 seconds</option>
                      <option value={120000}>120 seconds</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>Retry Attempts</label>
                    <select
                      value={settings.retries}
                      onChange={(event) =>
                        updateSetting("retries", Number(event.target.value))
                      }
                    >
                      <option value={0}>No retries</option>
                      <option value={1}>1 retry</option>
                      <option value={2}>2 retries</option>
                      <option value={3}>3 retries</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>Default Test Priority</label>
                    <select
                      value={settings.defaultPriority}
                      onChange={(event) =>
                        updateSetting("defaultPriority", event.target.value)
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="settings-divider" />

                <div className="settings-toggle-row">
                  <div className="settings-toggle-info">
                    <strong>Headless Browser Mode</strong>
                    <span>
                      Run browser automation without displaying the browser
                      window.
                    </span>
                  </div>

                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={settings.headless}
                      onChange={(event) =>
                        updateSetting("headless", event.target.checked)
                      }
                    />
                    <span className="settings-switch-slider" />
                  </label>
                </div>
              </section>

              {/* NOTIFICATIONS */}

              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="settings-section-icon orange">
                    <Bell size={21} />
                  </div>

                  <div>
                    <h2>Notifications</h2>
                    <p>Choose which notifications you want to enable.</p>
                  </div>
                </div>

                <div className="settings-toggle-list">
                  <div className="settings-toggle-row">
                    <div className="settings-toggle-info">
                      <strong>Email Notifications</strong>
                      <span>Enable email-related notifications.</span>
                    </div>

                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={settings.emailNotifications}
                        onChange={(event) =>
                          updateSetting(
                            "emailNotifications",
                            event.target.checked
                          )
                        }
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>

                  <div className="settings-toggle-row">
                    <div className="settings-toggle-info">
                      <strong>Execution Notifications</strong>
                      <span>Receive notifications about test executions.</span>
                    </div>

                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={settings.executionNotifications}
                        onChange={(event) =>
                          updateSetting(
                            "executionNotifications",
                            event.target.checked
                          )
                        }
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>

                  <div className="settings-toggle-row">
                    <div className="settings-toggle-info">
                      <strong>Failure Alerts</strong>
                      <span>Enable alerts for detected test failures.</span>
                    </div>

                    <label className="settings-switch">
                      <input
                        type="checkbox"
                        checked={settings.failureNotifications}
                        onChange={(event) =>
                          updateSetting(
                            "failureNotifications",
                            event.target.checked
                          )
                        }
                      />
                      <span className="settings-switch-slider" />
                    </label>
                  </div>
                </div>
              </section>

              {/* INTERFACE */}

              <section className="settings-card">
                <div className="settings-card-heading">
                  <div className="settings-section-icon green">
                    <Monitor size={21} />
                  </div>

                  <div>
                    <h2>Application Preferences</h2>
                    <p>Customize your dashboard experience.</p>
                  </div>
                </div>

                <div className="settings-toggle-row">
                  <div className="settings-toggle-info">
                    <strong>Compact Interface</strong>
                    <span>
                      Enable compact interface preference for future UI
                      customization.
                    </span>
                  </div>

                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={settings.compactMode}
                      onChange={(event) =>
                        updateSetting("compactMode", event.target.checked)
                      }
                    />
                    <span className="settings-switch-slider" />
                  </label>
                </div>
              </section>
            </div>

            {/* RIGHT SIDEBAR */}

            <aside className="settings-side-column">
              <section className="settings-card settings-connection-card">
                <div className="settings-card-heading">
                  <div className="settings-section-icon green">
                    <Server size={21} />
                  </div>

                  <div>
                    <h2>Backend Connection</h2>
                    <p>FastAPI service health.</p>
                  </div>
                </div>

                <div className="settings-connection-status">
                  {backendStatus === "connected" ? (
                    <>
                      <CheckCircle2 size={22} />
                      <div>
                        <strong>Connected</strong>
                        <span>Backend is responding.</span>
                      </div>
                    </>
                  ) : backendStatus === "disconnected" ? (
                    <>
                      <AlertCircle size={22} />
                      <div>
                        <strong>Disconnected</strong>
                        <span>Backend is not responding.</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <RefreshCw size={22} />
                      <div>
                        <strong>Checking...</strong>
                        <span>Testing backend connection.</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="settings-connection-url">
                  <span>API Base URL</span>
                  <strong>http://127.0.0.1:8000</strong>
                </div>

                <button
                  className="settings-check-button"
                  onClick={checkConnection}
                >
                  <RefreshCw size={15} />
                  Check Connection
                </button>
              </section>

              <section className="settings-card settings-info-card">
                <div className="settings-card-heading">
                  <div className="settings-section-icon blue">
                    <ShieldCheck size={21} />
                  </div>

                  <div>
                    <h2>System Information</h2>
                    <p>Application details.</p>
                  </div>
                </div>

                <div className="settings-info-row">
                  <span>Application</span>
                  <strong>TestPilot AI</strong>
                </div>

                <div className="settings-info-row">
                  <span>Platform</span>
                  <strong>Next.js</strong>
                </div>

                <div className="settings-info-row">
                  <span>Automation</span>
                  <strong>Playwright</strong>
                </div>

                <div className="settings-info-row">
                  <span>Backend</span>
                  <strong>FastAPI</strong>
                </div>

                <div className="settings-info-row">
                  <span>Database</span>
                  <strong>PostgreSQL</strong>
                </div>
              </section>

              <section className="settings-card settings-quick-info">
                <div className="settings-quick-info-icon">
                  <Play size={19} />
                </div>

                <h3>Ready to test?</h3>
                <p>
                  Configure your preferences and launch browser test
                  executions from the Test Execution workspace.
                </p>

                <a href="/executions">
                  Open Test Execution
                </a>
              </section>
            </aside>
          </div>

          <div className="settings-footer">
            <Clock size={15} />
            Preferences are stored locally in this browser.
          </div>
        </div>
      </main>
    </div>
  );
}
