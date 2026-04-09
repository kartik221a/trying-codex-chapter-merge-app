'use client';

import { useAppStore } from '@/lib/store';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDropzone } from 'react-dropzone';

function Row({ id, name }: { id: string; name: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} {...attributes} {...listeners} className="cursor-grab rounded-lg bg-white/5 p-2">
      {name}
    </li>
  );
}

export function UploadScreen() {
  const files = useAppStore((s) => s.files);
  const setFiles = useAppStore((s) => s.setFiles);
  const setStep = useAppStore((s) => s.setStep);
  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 50,
    onDrop: (accepted) => setFiles(accepted),
  });

  const ids = files.map((f) => f.name);
  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    const next = arrayMove(files, oldIndex, newIndex);
    setFiles(next);
  };

  return (
    <div className="card space-y-4">
      <div {...getRootProps()} className="rounded-xl border border-dashed border-white/30 p-10 text-center">
        <input {...getInputProps()} />
        Drag & drop up to 50 DOCX chapter files
      </div>
      <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ul className="space-y-2">{files.map((f) => <Row key={f.name} id={f.name} name={f.name} />)}</ul>
        </SortableContext>
      </DndContext>
      <button className="rounded-lg bg-accent px-4 py-2" disabled={!files.length} onClick={() => setStep('format')}>
        Next: Formatting
      </button>
    </div>
  );
}
