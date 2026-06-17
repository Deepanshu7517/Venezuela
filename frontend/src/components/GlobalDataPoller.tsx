"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setTelemetryData } from "@/store/telemetrySlice";
import { API_ENDPOINTS } from "@/lib/api";

export function GlobalDataPoller() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(API_ENDPOINTS.mongodb);
        if (res.data) {
          dispatch(setTelemetryData(res.data));
        }
      } catch (error) {
        console.error("Failed to fetch telemetry data:", error);
      }
    };

    // Initial fetch
    fetchData();

    // Polling every 3 seconds
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [dispatch]);

  return null; // This component does not render anything visually
}
