import { isVideoUrl } from "../api/utils/formValidation";

import { styles } from "./styles/markdownComponents.styles";

export const markdownComponents = {
	img: ({ src, alt }) => (
		<img
			src={src}
			alt={alt}
			loading="lazy"
			style={styles.media}
		/>
	),

	a: ({ href, children }) => {
		if (isVideoUrl(href)) {
			return (
				<video
					src={href}
					controls
					preload="metadata"
					style={styles.media}
				/>
			);
		}

		return (
			<a href={href} target="_blank" rel="noopener noreferrer">
				{children}
			</a>
		);
	},
};
