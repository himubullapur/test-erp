import { useEffect, useState } from 'react'
import Modal from '@/components/Modal'
import { setData } from '@/data/store'
import type { RoomMaster } from '@/types'

const ROOM_TYPES: RoomMaster['type'][] = [
  'Lecture Hall',
  'Laboratory',
  'Seminar',
  'Clinical Skills',
  'Tutorial',
]

export default function RoomModal({
  open,
  onClose,
  editRoom,
}: {
  open: boolean
  onClose: () => void
  editRoom: RoomMaster | null
}) {
  const [name, setName] = useState('')
  const [building, setBuilding] = useState('')
  const [capacity, setCapacity] = useState(60)
  const [type, setType] = useState<RoomMaster['type']>('Lecture Hall')

  useEffect(() => {
    if (!open) return
    if (editRoom) {
      setName(editRoom.name)
      setBuilding(editRoom.building ?? '')
      setCapacity(editRoom.capacity)
      setType(editRoom.type)
    } else {
      setName('')
      setBuilding('')
      setCapacity(60)
      setType('Lecture Hall')
    }
  }, [open, editRoom])

  function save() {
    if (!name.trim()) {
      alert('Room name is required.')
      return
    }
    setData((d) => {
      const list = [...d.rooms]
      if (editRoom) {
        const idx = list.findIndex((r) => r.id === editRoom.id)
        if (idx >= 0) {
          list[idx] = {
            ...editRoom,
            name: name.trim(),
            building: building.trim() || undefined,
            capacity,
            type,
          }
        }
      } else {
        list.push({
          id: `RM-${Date.now()}`,
          name: name.trim(),
          building: building.trim() || undefined,
          capacity,
          type,
        })
      }
      d.rooms = list
      return d
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={editRoom ? 'Edit Room' : 'Add Room'}>
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Room Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label">Building</label>
          <input className="input" value={building} onChange={(e) => setBuilding(e.target.value)} />
        </div>
        <div>
          <label className="label">Type</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value as RoomMaster['type'])}>
            {ROOM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Capacity</label>
          <input
            className="input"
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={save}>
          Save
        </button>
      </div>
    </Modal>
  )
}
