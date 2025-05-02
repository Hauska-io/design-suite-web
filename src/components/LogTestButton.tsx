import React from "react";
import logger from "../api/utils/logger";

interface LogTestButtonProps {
  className?: string;
}

const LogTestButton: React.FC<LogTestButtonProps> = ({ className }) => {
  const handleTestClick = () => {
    // Log a test info message
    logger.info({
      message: "Test log info message",
      method: "TEST",
      url: "/test-endpoint",
      status: 200,
      duration: 123,
      data: { test: "data" },
    });

    // Log a test error message
    logger.error({
      message: "Test log error message",
      method: "TEST",
      url: "/test-endpoint",
      status: 500,
      error: new Error("Test error"),
      duration: 456,
    });

    // Make a test API call to trigger the interceptors
    fetch("https://jsonplaceholder.typicode.com/todos/1")
      .then((response) => response.json())
      .then((data) => {
        console.log("Test API call successful:", data);
      })
      .catch((error) => {
        console.error("Test API call failed:", error);
      });
  };

  return (
    <button
      className={`px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${
        className || ""
      }`}
      onClick={handleTestClick}
    >
      Test Logs
    </button>
  );
};

export default LogTestButton;
