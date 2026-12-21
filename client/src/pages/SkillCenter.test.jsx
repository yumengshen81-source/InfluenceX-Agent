import React from 'react'
import {it,expect,vi,afterEach} from 'vitest'
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import SkillCenter,{parseSheet} from './SkillCenter'
import {catalog,execute,defaults} from '../skills.mjs'
vi.mock('../WorkspaceContext',()=>({useWorkspace:()=>({currentId:'test'})}))
afterEach(cleanup)
for(const s of catalog)it(s.name,()=>{
 render(<SkillCenter/>)
 fireEvent.click(screen.getByText(s.name))
 fireEvent.click(screen.getByText('载入示例'))
 fireEvent.click(screen.getByText('运行技能'))
 expect(screen.getByText('导出 Excel')).toBeTruthy()
 expect(screen.queryByRole('alert')).toBeNull()
 fireEvent.click(screen.getByText('全部技能'))
 expect(screen.getByText('达人运营技能中心')).toBeTruthy()
})
it('business rules',()=>{
 const test=i=>execute(catalog[i].id,catalog[i].sample,defaults)
 expect(test(3)[0].总成本上限).toBe(900)
 expect(test(3)[0].预计付费).toBe(12)
 expect(test(1)[0].CQS).toBe(100)
 expect(test(2)[1].合作线索).toContain('未确认')
 expect(test(8)[0].禁区).toContain('00:20')
 expect(test(7)[0].首要排查).toContain('UTM')
 expect(test(9)).toHaveLength(4)
 expect(execute('creator-cqs',[['Amy']])[0].CQS).toBe('—')
 expect(()=>parseSheet([['达人'],['Amy']],catalog[0])).toThrow()
 expect(()=>execute('pricing',[['Amy',1,1,55,1,1]])).toThrow()
})
