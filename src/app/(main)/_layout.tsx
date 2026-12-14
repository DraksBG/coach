import Gate from '@/features/session/Gate';
import Shell from '@/features/shell/Shell';

const MainLayout = () => (
	<Gate need="ready">
		<Shell />
	</Gate>
);

export default MainLayout;
