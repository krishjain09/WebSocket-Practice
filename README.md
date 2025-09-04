# Remote Log Watching System

## Problem Statement

This problem requires you to implement a **log watching solution** (similar to the `tail -f` command in UNIX). However, in this case, the log file is hosted on a remote machine (the same machine as your server code).

The log file is in **append-only mode**.

You may implement the server in **any programming language**.

---

## Requirements

You have to implement the following:

1. **Server-Side Program**  
   - Monitors the given log file.  
   - Streams updates that happen in the log file.  
   - Runs on the same machine as the log file.  

2. **Web-Based Client**  
   - Accessible via a URL like `http://localhost/log`.  
   - Displays updates in real-time **as and when they happen**.  
   - The page should not refresh to get new data.  
   - When the user visits for the first time, they should see the **last 10 lines** of the log file.  

---

## Problem Constraints

- The server should **push updates** to the clients in real time (no polling for entire file).  
- The log file may be **several GBs** in size.  
  - Optimize retrieval of the last 10 lines.  
- The server should **not retransmit the entire file** every time. It should only send new updates.  
- The solution must support **multiple clients simultaneously**.  
- The web page should:  
  - Not remain in a loading state after the first load.  
  - Not refresh for updates.  
- You may **not use off-the-shelf external libraries/tools** that provide tail-like functionality.  
- Evaluation will be based on:  
  - Working solution  
  - Code efficiency  
  - Handling of corner cases  

---
