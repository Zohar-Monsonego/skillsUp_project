// Owner: Dev C (ג)

import styles from "./JoinCourse.module.css";
import Button from "../../components/Button.jsx";
import { useState } from "react";
import Modal from "../../components/Modal.jsx";
import { useMutation } from "@tanstack/react-query";
import { joinProgram } from "../../api/student.api.js";

export default function JoinCourse() {
  //to remember if the pop up window (Modal) is open or not when clicking the button 'join course'
  const [open, setOpen] = useState(false);

  //to remember the joinCode fiiled in by the student
  const [joinCode, setJoinCode] = useState("");

  //handle the sending join code to the server
  const joinMutation = useMutation({
    mutationFn: joinProgram,
    onSuccess: handleClose,
  });

  function handleSubmit(e) {
    e.preventDefault();
    joinMutation.mutate(joinCode);
  }

  function handleClose() {
    setOpen(false);
    setJoinCode("");
    joinMutation.reset();
  }

  return (
    <section className={styles.root}>
      <Button onClick={() => setOpen(true)} variant="secondary">
        Join course
      </Button>
      <Modal open={open} title={"Join course"} onClose={handleClose}>
        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="joinCode">Join code</label>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              id="joinCode"
              placeholder="The join code you got from your teacher"
            ></input>
            {/* //the answer after trying to send the joincode to the database */}
            {joinMutation.error && (
              <p className="field-error" role="alert">
                {joinMutation.error.message}
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={!joinCode.trim() || joinMutation.isPending}
          >
            Join
          </Button>
        </form>
      </Modal>
    </section>
  );
}
