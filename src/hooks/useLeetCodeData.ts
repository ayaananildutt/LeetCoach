/// <reference types="chrome" />
import { useState, useEffect } from 'react';

export interface LeetCodeData {
    problemTitle: string;
    difficulty: string;
    problemDescription: string;
    userCode: string;
    isLoading: boolean;
}

export const useLeetCodeData = () => {
    const [data, setData] = useState<LeetCodeData>({
        problemTitle: "Waiting for LeetCode...",
        difficulty: "Easy",
        problemDescription: "",
        userCode: "",
        isLoading: true,
    });

    useEffect(() => {
        // Check if we are running as a Chrome Extension
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            // 1. Load initial data
            chrome.storage.local.get(['leetcodeData'], (result) => {
                if (result.leetcodeData) {
                    setData({ ...(result.leetcodeData as LeetCodeData), isLoading: false });
                }
            });

            // 2. Listen for changes
            const handleStorageChange = (changes: any, areaName: string) => {
                if (areaName === 'local' && changes.leetcodeData) {
                    setData({ ...(changes.leetcodeData.newValue as LeetCodeData), isLoading: false });
                }
            };

            chrome.storage.onChanged.addListener(handleStorageChange);

            return () => {
                chrome.storage.onChanged.removeListener(handleStorageChange);
            };
        } else {
            // Fallback for Localhost Testing
            console.log("Running in localhost mode (No Chrome Storage detected)");
            const mockTimer = setTimeout(() => {
                setData({
                    problemTitle: "Two Sum (Dev Mode)",
                    difficulty: "Easy",
                    problemDescription: "Given an array of integers...",
                    userCode: "class Solution: ...",
                    isLoading: false,
                });
            }, 1000);
            return () => clearTimeout(mockTimer);
        }
    }, []);

    return data;
};
