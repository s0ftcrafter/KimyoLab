import { DragLayer } from '../../lab/dnd'
import { useLab } from '../../lab/useLab'
import { Catalog } from './Catalog'
import { FlaskBench } from './FlaskBench'
import { TeacherPanel } from './TeacherPanel'
import { Toolbar } from './Toolbar'
import './styles.css'

export default function DesignB() {
  const lab = useLab()

  return (
    <div className="b-lab" lang={lab.language}>
      <Toolbar lab={lab} />
      <main className="b-workspace">
        <div className="b-reference">
          <Catalog lab={lab} />
          <TeacherPanel lab={lab} />
        </div>
        <FlaskBench lab={lab} />
      </main>
      <DragLayer />
    </div>
  )
}
