import React from 'react';
import Sketchbook from '../components/Sketchbook';

/* The field-journal sketchbook, given its own page ("Open the sketchbook"
   on the home page). It keeps its own dark reading-room scene. */
const FieldNotesPage = () => (
    <main className="w-full">
        <Sketchbook />
    </main>
);

export default FieldNotesPage;
